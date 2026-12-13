import type { Job } from "./types";
import { sourceName } from "./query";

export const feedPageSize = 12;

/** Short city and region labels stay intact. Long lists belong in the detail reader. */
export function locationPreview(location: string): string {
  const places = location.split(/[,;|]/).map(place => place.trim()).filter(Boolean);
  if (places.length <= 3) return location;
  return places.some(place => place.toLowerCase() === "argentina") ? "Argentina" : "Varias ubicaciones";
}

/** Project only the requested posts. Full descriptions, tags and locations stay server-side. */
export function feedPage(jobs: Job[], offset = 0) {
  return {
    count: jobs.length,
    jobs: jobs.slice(offset, offset + feedPageSize).map(job => ({
      id: job.id, title: job.title, company: job.company, url: job.url,
      location: locationPreview(job.location), workMode: job.workMode,
      source: sourceName(job), isNew: job.isNew,
    })),
  };
}

export type FeedPage = ReturnType<typeof feedPage>;
export type FeedPost = FeedPage["jobs"][number];
