import { createClient } from "@supabase/supabase-js";
import { canonicalizeUrl } from "@/lib/jobs/normalize";
import type { NormalizedJob } from "@/lib/connectors/contracts";
import { connectorCatalog } from "@/lib/connectors/catalog";

export const hasSupabaseAdminConfig = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

export type PersistJobsOptions = { completeSources?: string[]; now?: Date };
export type PersistJobsResult = { insertedOrUpdated: number; deactivated: number; canonicalConflicts: number };

/** Removes duplicate provider identities and canonical URLs before database writes. */
function uniqueJobsForPersistence(jobs: NormalizedJob[]): NormalizedJob[] {
  const seenIdentities = new Set<string>();
  const seenUrls = new Set<string>();
  return jobs.filter((job) => {
    const identity = `${job.source}:${job.externalId}`.toLowerCase();
    const url = canonicalizeUrl(job.url).toLowerCase();
    if (seenIdentities.has(identity) || seenUrls.has(url)) return false;
    seenIdentities.add(identity);
    seenUrls.add(url);
    return true;
  });
}

/** Upserts one reviewed collection and deactivates stale rows only for fully successful sources. */
export async function persistJobs(jobs: NormalizedJob[], options: PersistJobsOptions = {}): Promise<PersistJobsResult> {
  if (!hasSupabaseAdminConfig) return { insertedOrUpdated: 0, deactivated: 0, canonicalConflicts: 0 };
  const uniqueJobs = uniqueJobsForPersistence(jobs);
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const now = (options.now ?? new Date()).toISOString();
  let savedJobs: Array<{ id: string; source: string; external_id: string }> = [];
  let canonicalConflicts = 0;
  if (uniqueJobs.length) {
    const sourceRows = [...new Map(uniqueJobs.map((job) => [job.source, { slug: job.source, name: job.sourceLabel, endpoint: connectorCatalog.find((entry) => entry.id === job.source)?.endpoint ?? new URL(job.url).origin }])).values()];
    const { error: sourceError } = await client.from("sources").upsert(sourceRows, { onConflict: "slug" });
    if (sourceError) throw sourceError;
    const { data: sources, error: sourceReadError } = await client.from("sources").select("id,slug").in("slug", sourceRows.map((source) => source.slug));
    if (sourceReadError || !sources) throw sourceReadError ?? new Error("No se pudieron leer las fuentes creadas");
    const sourceIds = new Map(sources.map((source) => [source.slug, source.id]));
    const missingSource = sourceRows.find((source) => !sourceIds.get(source.slug));
    if (missingSource) throw new Error(`No se encontró la fuente persistida para ${missingSource.slug}`);
    const rows = uniqueJobs.map((job) => ({ source: job.source, source_label: job.sourceLabel, external_id: job.externalId, title: job.title, company_name: job.company, location_text: job.location, work_mode: job.workMode, salary_text: job.salary, canonical_url: canonicalizeUrl(job.url), original_url: job.url, description_text: job.description, tags: job.tags, published_at: job.postedAt, discovered_at: job.discoveredAt, last_seen_at: now, is_active: true, match_score: job.matchScore, is_new: job.isNew }));
    const { data: existingRows, error: existingReadError } = await client.from("jobs").select("id,source,external_id,canonical_url").in("canonical_url", rows.map((row) => row.canonical_url));
    if (existingReadError || !existingRows) throw existingReadError ?? new Error("No se pudieron comprobar las URLs existentes");
    const existingByCanonical = new Map(existingRows.map((row) => [String(row.canonical_url).toLowerCase(), row]));
    const rowsToUpsert = rows.filter((row) => {
      const existing = existingByCanonical.get(row.canonical_url.toLowerCase());
      if (existing && (String(existing.source) !== row.source || String(existing.external_id) !== row.external_id)) {
        canonicalConflicts += 1;
        return false;
      }
      return true;
    });
    if (rowsToUpsert.length) {
      const { data: upsertedJobs, error: jobError } = await client.from("jobs").upsert(rowsToUpsert, { onConflict: "source,external_id" }).select("id,source,external_id");
      if (jobError || !upsertedJobs) throw jobError ?? new Error("No se pudieron guardar las ofertas");
      savedJobs = upsertedJobs;
    }
    const links = savedJobs.map((job) => {
      const sourceId = sourceIds.get(job.source);
      if (!sourceId) throw new Error(`No se encontró la fuente persistida para ${job.source}`);
      return { job_id: job.id, source_id: sourceId, external_id: job.external_id, last_seen_at: now };
    });
    if (links.length) {
      const { error: linkError } = await client.from("job_sources").upsert(links, { onConflict: "job_id,source_id" });
      if (linkError) throw linkError;
    }
  }
  let deactivated = 0;
  for (const source of new Set(options.completeSources ?? [])) {
    const stale = client.from("jobs").update({ is_active: false, updated_at: now }).eq("source", source).eq("is_active", true).lt("last_seen_at", now).select("id");
    const { data: deactivatedRows, error: deactivationError } = await stale;
    if (deactivationError) throw deactivationError;
    deactivated += Array.isArray(deactivatedRows) ? (deactivatedRows as unknown[]).length : 0;
  }
  return { insertedOrUpdated: savedJobs.length, deactivated, canonicalConflicts };
}
