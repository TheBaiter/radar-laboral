import { createClient } from "@supabase/supabase-js";
import { fixtureJobs } from "./fixtures";
import type { DataOrigin, Job } from "./types";

export const hasSupabaseConfig = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
);

function mapRow(row: Record<string, unknown>): Job {
  return {
    id: String(row.id),
    externalId: String(row.external_id ?? ""),
    source: String(row.source ?? "unknown"),
    sourceLabel: String(row.source_label ?? row.source ?? "Fuente"),
    title: String(row.title ?? "Sin título"),
    company: String(row.company_name ?? "Empresa no informada"),
    location: String(row.location_text ?? "No informado"),
    workMode: (row.work_mode as Job["workMode"]) ?? "No informado",
    salary: row.salary_text ? String(row.salary_text) : null,
    postedAt: String(row.published_at ?? row.discovered_at ?? new Date().toISOString()),
    discoveredAt: String(row.discovered_at ?? new Date().toISOString()),
    url: String(row.canonical_url ?? row.original_url),
    description: String(row.description_text ?? ""),
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    matchScore: Number(row.match_score ?? 0),
    isNew: Boolean(row.is_new),
    isFixture: false,
  };
}

export async function getJobs(): Promise<Job[]> {
  if (!hasSupabaseConfig) return fixtureJobs;

  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data, error } = await client.from("jobs").select("*").order("published_at", { ascending: false }).limit(100);
  if (error || !data) return fixtureJobs;
  return data.map((row) => mapRow(row as Record<string, unknown>));
}

export async function getJobById(id: string): Promise<Job | undefined> {
  const jobs = await getJobs();
  return jobs.find((job) => job.id === id);
}

export function getDataOrigin(): DataOrigin {
  return hasSupabaseConfig ? "supabase" : "fixture";
}
