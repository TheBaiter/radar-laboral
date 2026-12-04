import type { Job } from "./types";

export type JobSortMode = "recent";

export const catalogTechnicalFilter = {
  roleTerms: ["full-stack", "full stack", "fullstack", "backend", "back-end", "frontend", "front-end", "software engineer", "ingeniero de software", "developer", "desarrollador", "technical lead", "tech lead", "team lead", "engineering manager", "solution architect", "solutions engineer", "integration", "integracion"],
  strongStackTerms: [".net", "c#", "react", "reactjs", "next.js", "nextjs", "next", "typescript", "javascript", "node.js", "nodejs", "node", "erp"],
  supportingStackTerms: ["api", "integration", "integracion"],
  eligibleLocationTerms: ["argentina", "cordoba", "cruz del eje", "capilla del monte", "villa de soto", "buenos aires", "capital federal", "caba", "bolivia", "brazil", "brasil", "chile", "colombia", "costa rica", "cuba", "ecuador", "el salvador", "guatemala", "honduras", "mexico", "nicaragua", "panama", "paraguay", "peru", "puerto rico", "uruguay", "venezuela", "haiti", "dominican republic", "jamaica", "trinidad and tobago", "guyana", "suriname", "belize", "barbados", "bahamas", "latin america", "america latina", "latam", "latinoamerica", "caribe", "caribbean", "central america", "south america"],
} as const;

function normalizeCatalogText(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function includesCatalogTerm(text: string, term: string): boolean {
  const pattern = normalizeCatalogText(term)
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\s+/g, "\\s+");
  return new RegExp(`(?:^|[^a-z0-9+#])${pattern}(?:$|[^a-z0-9+#])`).test(text);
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

/** Keeps the explicit technical and LATAM eligibility filter separate from personal fit or scoring. */
export function matchesTechnicalProfile(job: Job): boolean {
  const roleText = normalizeCatalogText(`${job.title} ${job.tags.join(" ")}`);
  const technicalText = normalizeCatalogText(`${job.title} ${job.tags.join(" ")} ${job.description}`);
  const locationText = normalizeCatalogText(job.location);
  const hasRoleFamily = catalogTechnicalFilter.roleTerms.some((term) => includesCatalogTerm(roleText, term));
  const hasStrongStackSignal = catalogTechnicalFilter.strongStackTerms.some((term) => includesCatalogTerm(technicalText, term));
  const supportingStackSignals = catalogTechnicalFilter.supportingStackTerms.filter((term) => includesCatalogTerm(technicalText, term));
  const hasStackSignal = hasStrongStackSignal || supportingStackSignals.length >= 2;
  const hasEligibleLocation = catalogTechnicalFilter.eligibleLocationTerms.some((term) => includesCatalogTerm(locationText, term));
  return hasRoleFamily && hasStackSignal && hasEligibleLocation;
}

/** Returns catalog offers that satisfy the configured technical and geography criteria. */
export function filterTechnicalProfile(jobs: Job[]): Job[] {
  return jobs.filter(matchesTechnicalProfile);
}

function timestampOrZero(value: string): number {
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? timestamp : 0;
}

/**
 * Returns a short, deterministic top slice for the dashboard.
 *
 * Fresh observation time is the primary signal so a repeated import surfaces
 * newly seen offers first. Published time and the stable catalog ID break ties;
 * this is a recent-catalog view, not personal compatibility scoring.
 */
export function getTechnicalHighlights(jobs: Job[], limit = 3): Job[] {
  const safeLimit = Math.max(0, Math.floor(limit));
  return [...filterTechnicalProfile(jobs)]
    .sort((a, b) => {
      const discoveredDelta = timestampOrZero(b.discoveredAt) - timestampOrZero(a.discoveredAt);
      if (discoveredDelta !== 0) return discoveredDelta;
      const postedDelta = timestampOrZero(b.postedAt) - timestampOrZero(a.postedAt);
      if (postedDelta !== 0) return postedDelta;
      return a.id.localeCompare(b.id);
    })
    .slice(0, safeLimit);
}

/** Sorts a filtered job collection without mutating the input array. */
export function sortJobs(jobs: Job[], sort: JobSortMode): Job[] {
  if (sort !== "recent") return [...jobs];
  return [...jobs].sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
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
