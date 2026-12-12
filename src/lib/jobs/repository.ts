import { demoJobs } from "./demo";
import { readLocalCatalog, type LocalSourceRun } from "./local-store";
import type { DataOrigin, Job } from "./types";
import { catalogEntry } from "./catalog-lifecycle";
import { sortJobs } from "./query";

export type JobsResult = { jobs: Job[]; origin: DataOrigin };
export type SourceRun = LocalSourceRun;

/** Only explicit demo mode can show fixtures. Missing files are empty, unreadable files are errors. */
async function snapshot() {
  if (process.env.RADAR_DATA_MODE === "demo") return { origin: "demo" as const, jobs: demoJobs, runs: [] };
  try {
    const local = await readLocalCatalog();
    return { origin: "local" as const, jobs: local?.jobs ?? [], runs: local?.sourceRuns ?? [] };
  } catch {
    return { origin: "fallback" as const, jobs: [], runs: [] };
  }
}

export async function getJobsWithOrigin(options: { includeArchived?: boolean; archiveOnly?: boolean } = {}): Promise<JobsResult> {
  const { origin, jobs } = await snapshot();
  if (origin === "demo") return { origin, jobs: options.archiveOnly ? [] : jobs };
  const now = new Date();
  const visible = jobs.map(job => catalogEntry(job, now)).filter(job =>
    options.includeArchived || (options.archiveOnly ? job.catalogStatus !== "active" : job.catalogStatus === "active"));
  return { origin, jobs: sortJobs(visible, "recent") };
}

export async function getJobById(id: string) {
  return (await getJobsWithOrigin({ includeArchived: true })).jobs.find(job => job.id === id);
}

export async function getSourceRuns(): Promise<{ runs: SourceRun[]; origin: DataOrigin }> {
  const { origin, runs } = await snapshot();
  return { origin, runs: [...runs].reverse() };
}
