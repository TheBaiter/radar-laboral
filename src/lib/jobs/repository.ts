import { loadEnvConfig } from "@next/env";
import { getSupabaseAdminClient } from "../supabase/admin";
import { demoJobs } from "./demo";
import { localCatalogExists, readLocalCatalog } from "./local-store";
import { jobSchema, type DataOrigin, type Job } from "./types";
import { catalogStatus } from "./catalog-lifecycle";

// Standalone Node collector scripts must load .env.local just like Next.js.
loadEnvConfig(process.cwd());

export const hasSupabaseConfig = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
);

export const dataMode = process.env.RADAR_DATA_MODE === "demo"
  ? "demo"
  : process.env.RADAR_DATA_MODE === "supabase" && hasSupabaseConfig
    ? "supabase"
    : "local";

export type JobsResult = { jobs: Job[]; origin: DataOrigin };
export type SourceRun = {
  id: string;
  source: string;
  sourceLabel: string;
  status: "running" | "completed" | "failed" | "rate_limited";
  startedAt: string;
  finishedAt: string | null;
  fetchedCount: number;
  insertedCount: number;
  updatedCount: number;
  errorCount: number;
  errorMessage: string | null;
  criteria: Record<string, unknown>;
};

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
    postedAt: String(row.published_at ?? "1970-01-01T00:00:00.000Z"),
    discoveredAt: String(row.discovered_at ?? "1970-01-01T00:00:00.000Z"),
    url: String(row.canonical_url ?? row.original_url ?? ""),
    description: String(row.description_text ?? ""),
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    isNew: Boolean(row.is_new),
    isFixture: false,
  });
  return parsed.success ? parsed.data : null;
}

export async function getJobsWithOrigin(options: { includeArchived?: boolean } = {}): Promise<JobsResult> {
  if (dataMode === "demo") return { jobs: demoJobs, origin: "demo" };
  if (dataMode === "supabase") {
    const client = getSupabaseAdminClient();
    if (!client) return { jobs: demoJobs, origin: "fallback" };
    const pageSize = 100;
    const rows: Record<string, unknown>[] = [];
    for (let from = 0; ; from += pageSize) {
      const { data, error } = await client.from("jobs").select("*").order("published_at", { ascending: false }).range(from, from + pageSize - 1);
      if (error || !data) return { jobs: demoJobs, origin: "fallback" };
      rows.push(...(data as Record<string, unknown>[]));
      if (data.length < pageSize) break;
    }
    return { jobs: rows.flatMap((row) => { const job = mapRow(row); return job ? [job] : []; }), origin: "supabase" };
  }

  try {
    const local = await readLocalCatalog();
    return local ? { jobs: options.includeArchived ? local.jobs : local.jobs.filter((job) => catalogStatus(job) === "active"), origin: "local" } : { jobs: demoJobs, origin: "demo" };
  } catch {
    return { jobs: demoJobs, origin: "fallback" };
  }
}

/** Loads the current job projection for callers that do not need provenance. */
export async function getJobs(): Promise<Job[]> {
  return (await getJobsWithOrigin()).jobs;
}

/** Resolves one job from the current projection without exposing persistence details. */
export async function getJobById(id: string): Promise<Job | undefined> {
  const { jobs } = await getJobsWithOrigin({ includeArchived: true });
  return jobs.find((job) => job.id === id);
}

/** Reports the configured source mode without making a network request. */
export function getDataOrigin(): DataOrigin {
  if (dataMode === "demo") return "demo";
  if (dataMode === "supabase") return "supabase";
  return localCatalogExists() ? "local" : "demo";
}

function mapSourceRun(row: Record<string, unknown>): SourceRun | null {
  const source = row.sources && typeof row.sources === "object" ? row.sources as Record<string, unknown> : {};
  const status = row.status;
  if (typeof row.id !== "string" || !["running", "completed", "failed", "rate_limited"].includes(String(status))) return null;
  return {
    id: row.id,
    source: String(source.slug ?? "unknown"),
    sourceLabel: String(source.name ?? source.slug ?? "Fuente"),
    status: status as SourceRun["status"],
    startedAt: String(row.started_at ?? ""),
    finishedAt: row.finished_at == null ? null : String(row.finished_at),
    fetchedCount: Number(row.fetched_count ?? 0),
    insertedCount: Number(row.inserted_count ?? 0),
    updatedCount: Number(row.updated_count ?? 0),
    errorCount: Number(row.error_count ?? 0),
    errorMessage: row.error_message == null ? null : String(row.error_message),
    criteria: row.criteria && typeof row.criteria === "object" ? row.criteria as Record<string, unknown> : {},
  };
}

export async function getSourceRuns(): Promise<{ runs: SourceRun[]; origin: DataOrigin }> {
  if (dataMode === "demo") return { runs: [], origin: "demo" };
  if (dataMode === "supabase") {
    const client = getSupabaseAdminClient();
    if (!client) return { runs: [], origin: "fallback" };
    const pageSize = 100;
    const rows: Record<string, unknown>[] = [];
    for (let from = 0; ; from += pageSize) {
      const { data, error } = await client.from("source_runs")
        .select("*, sources(name,slug)").order("started_at", { ascending: false }).range(from, from + pageSize - 1);
      if (error || !data) return { runs: [], origin: "fallback" };
      rows.push(...(data as Record<string, unknown>[]));
      if (data.length < pageSize) break;
    }
    return { runs: rows.map(mapSourceRun).filter((run): run is SourceRun => run !== null), origin: "supabase" };
  }

  try {
    const local = await readLocalCatalog();
    return local ? { runs: [...local.sourceRuns].reverse(), origin: "local" } : { runs: [], origin: "demo" };
  } catch {
    return { runs: [], origin: "fallback" };
  }
}
