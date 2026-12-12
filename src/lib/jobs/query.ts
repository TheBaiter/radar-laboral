import type { Job } from "./types";

export type JobSortMode = "recent";

/** Manual review is an import method. Group these links by the original website. */
export function sourceName(job: Job): string {
  return job.source === "manual-review" ? new URL(job.url).hostname.replace(/^www\./, "") || job.sourceLabel : job.sourceLabel;
}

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
  const matchesSource = !filters.source || job.source === filters.source || job.sourceLabel === filters.source || sourceName(job) === filters.source;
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

function timestampOrZero(value: string): number {
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? timestamp : 0;
}

/** First import wins over publication or later verification. Legacy rows use first observation. */
export function sortJobs(jobs: Job[], sort: JobSortMode): Job[] {
  if (sort !== "recent") return [...jobs];
  const time = (job: Job) => timestampOrZero(job.lifecycle?.firstSavedAt ?? job.discoveredAt);
  return [...jobs].sort((a, b) => time(b) - time(a) || a.id.localeCompare(b.id));
}

/** Groups source counts once so sidebars and summaries avoid repeated scans. */
export function countJobsBySource(jobs: Job[]): Array<{ source: string; label: string; count: number }> {
  const groups = new Map<string, { source: string; label: string; count: number }>();
  for (const job of jobs) {
    const label = sourceName(job);
    const source = job.source === "manual-review" ? label : job.source;
    const current = groups.get(source);
    if (current) current.count += 1;
    else groups.set(source, { source, label, count: 1 });
  }
  return [...groups.values()];
}
