import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { connectorCatalog } from "@/lib/connectors/catalog";
import type { JobConnector } from "@/lib/connectors/contracts";
import { canonicalizeUrl } from "@/lib/jobs/normalize";
import type { CollectionResult } from "@/lib/jobs/collection";
import type { NormalizedJob } from "@/lib/connectors/contracts";

// Standalone Node collector scripts must load .env.local just like Next.js.
nextEnv.loadEnvConfig(process.cwd());

export const hasSupabaseAdminConfig = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

export function getSupabaseAdminClient() {
  if (!hasSupabaseAdminConfig) return null;
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

/**
 * Persists source observations without losing a job's primary identity.
 * A second provider linking to the same canonical URL adds provenance rather than
 * overwriting jobs.source/external_id. This path is deliberately sequential for
 * the private, on-demand MVP; use a database RPC if concurrent writers are added.
 */
export async function persistJobs(jobs: NormalizedJob[]): Promise<{ insertedOrUpdated: number }> {
  if (!hasSupabaseAdminConfig || jobs.length === 0) return { insertedOrUpdated: 0 };

  const client = getSupabaseAdminClient();
  if (!client) return { insertedOrUpdated: 0 };
  const sourceIdBySlug = new Map<string, string>();
  let insertedOrUpdated = 0;

  for (const job of jobs) {
    let sourceId = sourceIdBySlug.get(job.source);
    if (!sourceId) {
      const catalog = connectorCatalog.find((entry) => entry.id === job.source);
      const endpoint = catalog?.endpoint ?? new URL(job.url).origin;
      const { data: source, error } = await client.from("sources")
        .upsert({ slug: job.source, name: job.sourceLabel, endpoint }, { onConflict: "slug" })
        .select("id").single();
      if (error || !source) throw error ?? new Error("No se pudo registrar la fuente");
      sourceId = source.id as string;
      sourceIdBySlug.set(job.source, sourceId);
    }

    const url = canonicalizeUrl(job.url);
    const { data: sameSource, error: sourceLookupError } = await client.from("jobs")
      .select("id,source,external_id").eq("source", job.source).eq("external_id", job.externalId).maybeSingle();
    if (sourceLookupError) throw sourceLookupError;
    const { data: sameUrl, error: urlLookupError } = await client.from("jobs")
      .select("id,source,external_id").eq("canonical_url", url).maybeSingle();
    if (urlLookupError) throw urlLookupError;

    if (sameSource && sameUrl && sameSource.id !== sameUrl.id) {
      throw new Error("Identidades en conflicto: el ID externo y la URL apuntan a ofertas distintas");
    }

    const now = new Date().toISOString();
    const existing = sameSource ?? sameUrl;
    let jobId: string;

    if (existing) {
      jobId = existing.id as string;
      const sameOrigin = existing.source === job.source && existing.external_id === job.externalId;
      const updates = sameOrigin
        ? {
            title: job.title, company_name: job.company, location_text: job.location,
            work_mode: job.workMode, salary_text: job.salary, canonical_url: url,
            original_url: job.url, description_text: job.description, tags: job.tags,
            published_at: job.postedAt,
            last_seen_at: now, updated_at: now,
          }
        : { last_seen_at: now, updated_at: now };
      const { error } = await client.from("jobs").update(updates).eq("id", jobId);
      if (error) throw error;
    } else {
      const row = {
        source: job.source, source_label: job.sourceLabel, external_id: job.externalId,
        title: job.title, company_name: job.company, location_text: job.location,
        work_mode: job.workMode, salary_text: job.salary, canonical_url: url,
        original_url: job.url, description_text: job.description, tags: job.tags,
        published_at: job.postedAt, discovered_at: job.discoveredAt,
        last_seen_at: now, is_active: true, is_new: true,
      };
      const { data: inserted, error } = await client.from("jobs").insert(row).select("id").single();
      if (error || !inserted) throw error ?? new Error("No se pudo guardar la oferta");
      jobId = inserted.id as string;
    }

    const { data: oldLink, error: lookupError } = await client.from("job_sources")
      .select("job_id").eq("source_id", sourceId).eq("external_id", job.externalId).maybeSingle();
    if (lookupError) throw lookupError;
    if (oldLink && oldLink.job_id !== jobId) {
      throw new Error("Identidades en conflicto: un ID externo ya pertenece a otra oferta");
    }

    const { error: linkError } = await client.from("job_sources")
      .upsert({ job_id: jobId, source_id: sourceId, external_id: job.externalId, source_url: job.url, last_seen_at: now }, { onConflict: "source_id,external_id" });
    if (linkError) throw linkError;
    insertedOrUpdated += 1;
  }
  return { insertedOrUpdated };
}

function errorMessage(reason: unknown): string {
  return (reason instanceof Error ? reason.message : String(reason)).slice(0, 500);
}

export async function recordSourceRuns(
  connectors: readonly Pick<JobConnector, "id" | "label" | "endpoint">[],
  result: CollectionResult,
  startedAt: string,
  query: string | null,
): Promise<number> {
  const client = getSupabaseAdminClient();
  if (!client) return 0;
  const statsByConnector = new Map(result.connectorStats.map((stats) => [stats.connectorId, stats]));
  const failuresByConnector = new Map(result.failures.map((failure) => [failure.connectorId, failure.reason]));
  let recorded = 0;
  for (const connector of connectors) {
    const catalog = connectorCatalog.find((entry) => entry.id === connector.id);
    const { data: source, error: sourceError } = await client.from("sources")
      .upsert({ slug: connector.id, name: connector.label, endpoint: catalog?.endpoint ?? connector.endpoint }, { onConflict: "slug" })
      .select("id").single();
    if (sourceError || !source) throw sourceError ?? new Error("No se pudo registrar la fuente");
    const stats = statsByConnector.get(connector.id) ?? { connectorId: connector.id, received: 0, valid: 0, invalid: 0 };
    const failure = failuresByConnector.get(connector.id);
    const { error } = await client.from("source_runs").insert({
      source_id: source.id,
      status: failure ? "failed" : "completed",
      started_at: startedAt,
      finished_at: new Date().toISOString(),
      fetched_count: stats.received,
      inserted_count: stats.valid,
      updated_count: 0,
      error_count: stats.invalid + (failure ? 1 : 0),
      error_message: failure ? errorMessage(failure) : null,
      criteria: query ? { query } : {},
    });
    if (error) throw error;
    recorded += 1;
  }
  return recorded;
}
