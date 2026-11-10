import type { Job } from "./types";

export function normalizeText(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

export function canonicalizeUrl(value: string): string {
  try {
    const url = new URL(value);
    url.hash = "";
    return url.toString().replace(/\/$/, "");
  } catch {
    return value.trim();
  }
}

export function jobKey(job: Pick<Job, "source" | "externalId" | "url">): string {
  return `${job.source}:${job.externalId || canonicalizeUrl(job.url)}`.toLowerCase();
}

export function dedupeJobs(jobs: Job[]): Job[] {
  const unique = new Map<string, Job>();
  const seen = new Set<string>();
  for (const job of jobs) {
    const identityKey = jobKey(job);
    const urlKey = `url:${canonicalizeUrl(job.url).toLowerCase()}`;
    if (seen.has(identityKey) || seen.has(urlKey)) continue;
    unique.set(identityKey, job);
    seen.add(identityKey);
    seen.add(urlKey);
  }
  return [...unique.values()];
}

export function stripHtml(value: string | null | undefined): string {
  return normalizeText((value ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " "));
}
