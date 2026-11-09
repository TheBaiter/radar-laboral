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
  for (const job of jobs) {
    const key = jobKey(job);
    if (!unique.has(key)) unique.set(key, job);
  }
  return [...unique.values()];
}

export function stripHtml(value: string | null | undefined): string {
  return normalizeText((value ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " "));
}
