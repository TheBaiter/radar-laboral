import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { demoJobs } from "./demo";
import { jobSchema, type DataOrigin, type Job } from "./types";

// Standalone Node collector scripts must load .env.local just like Next.js.
loadEnvConfig(process.cwd());

export const hasSupabaseConfig = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
);

export const dataMode = process.env.RADAR_DATA_MODE === "supabase" ? "supabase" : "demo";

export type JobsResult = { jobs: Job[]; origin: DataOrigin };

/** Maps one persistence row into the UI job contract and drops invalid boundaries. */
function mapRow(row: Record<string, unknown>): Job | null {
  const rawId = row.id;
  const id = typeof rawId === "string" || typeof rawId === "number" ? String(rawId) : "";
  if (!id) return null;
  const parsed = jobSchema.safeParse({
    id,
    externalId: String(row.external_id ?? ""),
    source: String(row.source ?? "unknown"),
    sourceLabel: String(row.source_label ?? row.source ?? "Fuente"),
    title: String(row.title ?? "Sin título"),
    company: String(row.company_name ?? "Empresa no informada"),
    location: String(row.location_text ?? "No informado"),
    workMode: (row.work_mode as Job["workMode"]) ?? "No informado",
    salary: row.salary_text ? String(row.salary_text) : null,
    postedAt: String(row.published_at ?? row.discovered_at ?? "1970-01-01T00:00:00.000Z"),
    discoveredAt: String(row.discovered_at ?? "1970-01-01T00:00:00.000Z"),
    url: String(row.canonical_url ?? row.original_url ?? ""),
    description: String(row.description_text ?? ""),
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    matchScore: Number(row.match_score ?? 0),
    isNew: Boolean(row.is_new),
    isFixture: false,
    evaluation: row.evaluation ?? null,
  });
  return parsed.success ? parsed.data : null;
}

export async function getJobsWithOrigin(): Promise<JobsResult> {
  if (dataMode === "demo" || !hasSupabaseConfig) return { jobs: demoJobs, origin: "demo" };

  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data, error } = await client.from("jobs").select("*").order("published_at", { ascending: false }).limit(100);
  if (error || !data) return { jobs: demoJobs, origin: "fallback" };
  return { jobs: data.flatMap((row) => { const job = mapRow(row as Record<string, unknown>); return job ? [job] : []; }), origin: "supabase" };
}

/** Loads the current job projection for callers that do not need provenance. */
export async function getJobs(): Promise<Job[]> {
  return (await getJobsWithOrigin()).jobs;
}

/** Resolves one job from the current projection without exposing persistence details. */
export async function getJobById(id: string): Promise<Job | undefined> {
  const jobs = await getJobs();
  return jobs.find((job) => job.id === id);
}

/** Reports the configured source mode without making a network request. */
export function getDataOrigin(): DataOrigin {
  return dataMode === "supabase" && hasSupabaseConfig ? "supabase" : "demo";
}
