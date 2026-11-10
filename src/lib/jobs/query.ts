import type { Job } from "./types";

export type JobSortMode = "match" | "recent";

export type JobQuery = {
  query?: string;
  source?: string;
  mode?: Job["workMode"] | "";
  isNew?: boolean;
  tag?: string | null;
  savedOnly?: boolean;
  savedIds?: ReadonlySet<string>;
};

/** Builds the canonical text projection used by every job search surface. */
export function getJobSearchText(job: Job): string {
  return `${job.title} ${job.company} ${job.location} ${job.tags.join(" ")}`.toLowerCase();
}

/** Checks one job against the shared query, filter, and saved-view contract. */
export function matchesJobQuery(job: Job, filters: JobQuery): boolean {
  const normalizedQuery = filters.query?.trim().toLowerCase() ?? "";
  const matchesQuery = !normalizedQuery || getJobSearchText(job).includes(normalizedQuery);
  const matchesSource = !filters.source || job.source === filters.source || job.sourceLabel === filters.source;
  const matchesMode = !filters.mode || job.workMode === filters.mode;
  const matchesNew = filters.isNew === undefined || job.isNew === filters.isNew;
  const matchesTag = !filters.tag || job.tags.includes(filters.tag);
  const matchesSaved = !filters.savedOnly || Boolean(filters.savedIds?.has(job.id));
  return matchesQuery && matchesSource && matchesMode && matchesNew && matchesTag && matchesSaved;
}

/** Filters a job collection without mutating the input array. */
export function filterJobs(jobs: Job[], filters: JobQuery): Job[] {
  return jobs.filter((job) => matchesJobQuery(job, filters));
}

/** Sorts a filtered job collection without mutating the input array. */
export function sortJobs(jobs: Job[], sort: JobSortMode): Job[] {
  return [...jobs].sort((a, b) => sort === "match" ? b.matchScore - a.matchScore : new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
}

/** Groups source counts once so sidebars and summaries avoid repeated scans. */
export function countJobsBySource(jobs: Job[]): Array<{ source: string; label: string; count: number }> {
  const groups = new Map<string, { source: string; label: string; count: number }>();
  for (const job of jobs) {
    const current = groups.get(job.source);
    if (current) current.count += 1;
    else groups.set(job.source, { source: job.source, label: job.sourceLabel, count: 1 });
  }
  return [...groups.values()];
}
