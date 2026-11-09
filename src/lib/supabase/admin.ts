import { createClient } from "@supabase/supabase-js";
import { canonicalizeUrl } from "@/lib/jobs/normalize";
import type { NormalizedJob } from "@/lib/connectors/contracts";

export const hasSupabaseAdminConfig = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

export async function persistJobs(jobs: NormalizedJob[]): Promise<{ insertedOrUpdated: number }> {
  if (!hasSupabaseAdminConfig) return { insertedOrUpdated: 0 };
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const sourceRows = [...new Map(jobs.map((job) => [job.source, { slug: job.source, name: job.sourceLabel, endpoint: job.url.split("/").slice(0, 3).join("/") }])).values()];
  const { error: sourceError } = await client.from("sources").upsert(sourceRows, { onConflict: "slug" });
  if (sourceError) throw sourceError;
  const { data: sources, error: sourceReadError } = await client.from("sources").select("id,slug").in("slug", sourceRows.map((source) => source.slug));
  if (sourceReadError || !sources) throw sourceReadError ?? new Error("No se pudieron leer las fuentes creadas");
  const sourceIds = new Map(sources.map((source) => [source.slug, source.id]));
  const rows = jobs.map((job) => ({ source: job.source, source_label: job.sourceLabel, external_id: job.externalId, title: job.title, company_name: job.company, location_text: job.location, work_mode: job.workMode, salary_text: job.salary, canonical_url: canonicalizeUrl(job.url), original_url: job.url, description_text: job.description, tags: job.tags, published_at: job.postedAt, discovered_at: job.discoveredAt, last_seen_at: new Date().toISOString(), is_active: true, match_score: job.matchScore, is_new: job.isNew }));
  const { data: savedJobs, error: jobError } = await client.from("jobs").upsert(rows, { onConflict: "source,external_id" }).select("id,source,external_id");
  if (jobError || !savedJobs) throw jobError ?? new Error("No se pudieron guardar las ofertas");
  const links = savedJobs.flatMap((job) => { const sourceId = sourceIds.get(job.source); return sourceId ? [{ job_id: job.id, source_id: sourceId, external_id: job.external_id }] : []; });
  if (links.length) {
    const { error: linkError } = await client.from("job_sources").upsert(links, { onConflict: "job_id,source_id" });
    if (linkError) throw linkError;
  }
  return { insertedOrUpdated: savedJobs.length };
}
