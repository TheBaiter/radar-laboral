import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { connectorCatalog } from "@/lib/connectors/catalog";
import type { JobConnector } from "@/lib/connectors/contracts";
import { canonicalizeUrl } from "@/lib/jobs/normalize";
import type { CollectionResult } from "@/lib/jobs/collection";
import type { NormalizedJob } from "@/lib/connectors/contracts";
import type { SearchCriteria } from "@/lib/jobs/search-contract";

// Standalone Node collector scripts must load .env.local just like Next.js.
loadEnvConfig(process.cwd());

export const hasSupabaseAdminConfig = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

export function getSupabaseAdminClient() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

type SupabaseAdminClient = NonNullable<ReturnType<typeof getSupabaseAdminClient>>;
type JobIdentity = { id: string; source: string; external_id: string };
type SourceLinkIdentity = { job_id: string; source_id: string; external_id: string };
type SourceRunConnector = Pick<JobConnector, "id" | "label" | "endpoint" | "sourceId" | "transport" | "provider">;
export type SourceRunDiagnostics = {
  state: "ready" | "partial" | "blocked";
  skippedSources: Array<{ source: string; reason: string }>;
  unavailableMethods: string[];
  unsupportedFilters: string[];
};

export type SourcePersistenceStats = { inserted: number; updated: number };
export type PersistenceSummary = {
  insertedOrUpdated: number;
  bySource: Record<string, SourcePersistenceStats>;
};

function diagnosticsReceipt(diagnostics: SourceRunDiagnostics): SourceRunDiagnostics {
  return {
    state: diagnostics.state,
    skippedSources: diagnostics.skippedSources,
    unavailableMethods: diagnostics.unavailableMethods,
    unsupportedFilters: diagnostics.unsupportedFilters,
  };
}

/** Adds the effective source/method/provider receipt without copying credentials or raw provider payloads. */
export function buildSourceRunCriteria(
  criteria: SearchCriteria,
  connector: Pick<JobConnector, "id" | "sourceId" | "transport" | "provider">,
  diagnostics?: SourceRunDiagnostics,
): Record<string, unknown> {
  return {
    ...criteria,
    execution: {
      source: connector.id,
      sourceFamily: connector.sourceId ?? connector.id,
      method: connector.transport,
      provider: connector.provider,
    },
    ...(diagnostics ? { diagnostics: diagnosticsReceipt(diagnostics) } : {}),
  };
}

function isUniqueViolation(reason: unknown): boolean {
  return typeof reason === "object" && reason !== null && (reason as { code?: unknown }).code === "23505";
}

async function readJobIdentity(client: SupabaseAdminClient, source: string, externalId: string, url: string) {
  const { data: sameSource, error: sourceLookupError } = await client.from("jobs")
    .select("id,source,external_id").eq("source", source).eq("external_id", externalId).maybeSingle();
  if (sourceLookupError) throw sourceLookupError;
  const { data: sameUrl, error: urlLookupError } = await client.from("jobs")
    .select("id,source,external_id").eq("canonical_url", url).maybeSingle();
  if (urlLookupError) throw urlLookupError;
  return { sameSource: sameSource as JobIdentity | null, sameUrl: sameUrl as JobIdentity | null };
}

async function readSourceLink(client: SupabaseAdminClient, sourceId: string, externalId: string) {
  const { data, error } = await client.from("job_sources")
    .select("job_id,source_id,external_id").eq("source_id", sourceId).eq("external_id", externalId).maybeSingle();
  if (error) throw error;
  return data as SourceLinkIdentity | null;
}

function chooseJobIdentity(sameSource: JobIdentity | null, sameUrl: JobIdentity | null) {
  if (sameSource && sameUrl && sameSource.id !== sameUrl.id) {
    throw new Error("Identidades en conflicto: el ID externo y la URL apuntan a ofertas distintas");
  }
  return sameSource ?? sameUrl;
}

function sourceLinkConflict() {
  return new Error("Identidades en conflicto: un ID externo ya pertenece a otra oferta");
}

async function persistSourceLink(
  client: SupabaseAdminClient,
  sourceId: string,
  externalId: string,
  jobId: string,
  sourceUrl: string,
  now: string,
) {
  const payload = { job_id: jobId, source_id: sourceId, external_id: externalId, source_url: sourceUrl, last_seen_at: now };
  const existing = await readSourceLink(client, sourceId, externalId);
  if (existing && existing.job_id !== jobId) throw sourceLinkConflict();
  if (existing) {
    const { error } = await client.from("job_sources").update({ source_url: sourceUrl, last_seen_at: now })
      .eq("source_id", sourceId).eq("external_id", externalId);
    if (error) throw error;
    return;
  }

  const { error } = await client.from("job_sources").insert(payload);
  if (!error) return;
  if (!isUniqueViolation(error)) throw error;

  const winner = await readSourceLink(client, sourceId, externalId);
  if (!winner) throw error;
  if (winner.job_id !== jobId) throw sourceLinkConflict();
  const { error: updateError } = await client.from("job_sources")
    .update({ source_url: sourceUrl, last_seen_at: now })
    .eq("source_id", sourceId).eq("external_id", externalId);
  if (updateError) throw updateError;
}

async function removeUnlinkedJob(client: SupabaseAdminClient, jobId: string) {
  const { data: links, error: linkError } = await client.from("job_sources")
    .select("job_id").eq("job_id", jobId).limit(1);
  if (linkError) throw linkError;
  if (links?.length) return;
  const { error } = await client.from("jobs").delete().eq("id", jobId);
  if (error) throw error;
}

/**
 * Persists source observations without losing a job's primary identity.
 * A second provider linking to the same canonical URL adds provenance rather than
 * overwriting jobs.source/external_id. This path is deliberately sequential for
 * the private, on-demand MVP. A concurrent manual writer that wins the unique
 * insert race is reread and reconciled; a database RPC would still be needed
 * before introducing high-volume or multi-worker ingestion.
 */
export async function persistJobs(jobs: NormalizedJob[]): Promise<PersistenceSummary> {
  if (!hasSupabaseAdminConfig || jobs.length === 0) return { insertedOrUpdated: 0, bySource: {} };

  const client = getSupabaseAdminClient();
  if (!client) return { insertedOrUpdated: 0, bySource: {} };
  const sourceIdBySlug = new Map<string, string>();
  const bySource: Record<string, SourcePersistenceStats> = {};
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
    const { sameSource, sameUrl } = await readJobIdentity(client, job.source, job.externalId, url);
    const existingLink = await readSourceLink(client, sourceId, job.externalId);
    const now = new Date().toISOString();
    const existing = chooseJobIdentity(sameSource, sameUrl);
    if (existingLink && (!existing || existingLink.job_id !== existing.id)) throw sourceLinkConflict();
    let jobId: string;
    let createdJobId: string | null = null;

    const updateExistingJob = async (existingJob: JobIdentity) => {
      const sameOrigin = existingJob.source === job.source && existingJob.external_id === job.externalId;
      const updates = sameOrigin
        ? {
            title: job.title, company_name: job.company, location_text: job.location,
            work_mode: job.workMode, salary_text: job.salary, canonical_url: url,
            original_url: job.url, description_text: job.description, tags: job.tags,
            ...(job.postedAt === "1970-01-01T00:00:00.000Z" ? {} : { published_at: job.postedAt }),
            last_seen_at: now, updated_at: now,
          }
        : { last_seen_at: now, updated_at: now };
      const { error } = await client.from("jobs").update(updates).eq("id", existingJob.id);
      if (error) throw error;
      return existingJob.id;
    };

    if (existing) {
      jobId = await updateExistingJob(existing);
    } else {
      const row = {
        source: job.source, source_label: job.sourceLabel, external_id: job.externalId,
        title: job.title, company_name: job.company, location_text: job.location,
        work_mode: job.workMode, salary_text: job.salary, canonical_url: url,
        original_url: job.url, description_text: job.description, tags: job.tags,
        published_at: job.postedAt === "1970-01-01T00:00:00.000Z" ? null : job.postedAt, discovered_at: job.discoveredAt,
        last_seen_at: now, is_active: true, is_new: true,
      };
      const { data: inserted, error } = await client.from("jobs").insert(row).select("id").single();
      if (!error && inserted) {
        jobId = inserted.id as string;
        createdJobId = jobId;
      } else if (error && isUniqueViolation(error)) {
        // Another manual run may have inserted this identity after the initial read.
        // Reconcile the winner instead of turning an idempotent retry into a failed run.
        const retryIdentity = await readJobIdentity(client, job.source, job.externalId, url);
        const retryExisting = chooseJobIdentity(retryIdentity.sameSource, retryIdentity.sameUrl);
        if (!retryExisting) throw error;
        jobId = await updateExistingJob(retryExisting);
      } else {
        throw error ?? new Error("No se pudo guardar la oferta");
      }
    }

    try {
      await persistSourceLink(client, sourceId, job.externalId, jobId, job.url, now);
    } catch (error) {
      if (createdJobId) {
        try {
          await removeUnlinkedJob(client, createdJobId);
        } catch (cleanupError) {
          throw new Error(`No se pudo reconciliar la procedencia y tampoco limpiar la oferta creada: ${String(cleanupError)}`);
        }
      }
      throw error;
    }
    insertedOrUpdated += 1;
    const sourceKey = job.sourceLabel.toLowerCase();
    const sourceStats = bySource[sourceKey] ?? { inserted: 0, updated: 0 };
    if (createdJobId) sourceStats.inserted += 1;
    else sourceStats.updated += 1;
    bySource[sourceKey] = sourceStats;
  }
  return { insertedOrUpdated, bySource };
}

function errorMessage(reason: unknown): string {
  return (reason instanceof Error ? reason.message : String(reason)).slice(0, 500);
}

export async function recordSourceRuns(
  connectors: readonly SourceRunConnector[],
  result: CollectionResult,
  startedAt: string,
  criteria: SearchCriteria,
  diagnostics?: SourceRunDiagnostics,
  persistence?: PersistenceSummary,
): Promise<number> {
  const client = getSupabaseAdminClient();
  if (!client) return 0;
  const statsByConnector = new Map(result.connectorStats.map((stats) => [stats.connectorId, stats]));
  const failuresByConnector = new Map(result.failures.map((failure) => [failure.connectorId, failure.reason]));
  let recorded = 0;
  for (const connector of connectors) {
    const sourceSlug = connector.sourceId && connector.id === connector.sourceId ? connector.sourceId : connector.id;
    const catalog = connectorCatalog.find((entry) => entry.id === sourceSlug);
    const { data: source, error: sourceError } = await client.from("sources")
      .upsert({ slug: sourceSlug, name: connector.label, endpoint: catalog?.endpoint ?? connector.endpoint }, { onConflict: "slug" })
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
      inserted_count: persistence?.bySource[connector.label.toLowerCase()]?.inserted ?? 0,
      updated_count: persistence?.bySource[connector.label.toLowerCase()]?.updated ?? 0,
      error_count: stats.invalid + (failure ? 1 : 0),
      error_message: failure ? errorMessage(failure) : null,
      criteria: buildSourceRunCriteria(criteria, connector, diagnostics),
    });
    if (error) throw error;
    recorded += 1;
  }
  return recorded;
}
