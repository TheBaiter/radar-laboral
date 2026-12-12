import type { Job } from "./types";

export const unknownPublication = "1970-01-01T00:00:00.000Z";
export const reviewMaxAgeDays = 30;
export type CatalogStatus = "active" | "needs-review" | "expired" | "closed";

/** Local display policy, not a claim of remote vacancy availability. */
export function catalogStatus(job: Job, now = new Date()): CatalogStatus {
  if (job.lifecycle?.closedAt) return "closed";
  if (job.lifecycle?.expiresAt && Date.parse(job.lifecycle.expiresAt) <= now.valueOf()) return "expired";
  const observed = Date.parse(job.lifecycle ? job.lifecycle.lastVerifiedAt ?? "" : job.discoveredAt);
  if (!Number.isFinite(observed) || observed <= 0 || observed > now.valueOf() + 300_000 ||
      now.valueOf() - observed >= reviewMaxAgeDays * 86_400_000) return "needs-review";
  return "active";
}

/** Keep established facts when a later observation omits them; never reset identity or history. */
export function mergeKnownFacts(existing: Job, incoming: Job): Job {
  return {
    ...existing,
    ...incoming,
    id: existing.id,
    isNew: existing.isNew,
    isFixture: existing.isFixture,
    location: incoming.location === "No informado" ? existing.location : incoming.location,
    workMode: incoming.workMode === "No informado" ? existing.workMode : incoming.workMode,
    salary: incoming.salary ?? existing.salary,
    postedAt: incoming.postedAt === unknownPublication ? existing.postedAt : incoming.postedAt,
    discoveredAt: existing.discoveredAt === unknownPublication ? incoming.discoveredAt : existing.discoveredAt,
    description: incoming.description || existing.description,
    tags: incoming.tags.length ? incoming.tags : existing.tags,
    ...(existing.lifecycle ? { lifecycle: existing.lifecycle } : {}),
  };
}

export const newOfferDays = 7;

/** Read-time projection shared by CLI and web. Never trust a stale stored badge. */
export function catalogEntry(job: Job, now: Date) {
  const status = catalogStatus(job, now);
  const age = now.valueOf() - Date.parse(job.lifecycle?.firstSavedAt ?? "");
  return { ...job, catalogStatus: status, isNew: status === "active" && age >= 0 && age < newOfferDays * 86_400_000 };
}

/** Next observable local status/badge transition; no source requests or periodic polling. */
export function nextCatalogTransition(jobs: readonly Job[], now: Date): number | null {
  const time = now.valueOf();
  let next = Infinity;
  for (const job of jobs) {
    if (job.lifecycle?.closedAt) continue;
    const expiry = Date.parse(job.lifecycle?.expiresAt ?? "");
    if (Number.isFinite(expiry) && expiry <= time) continue;
    const observed = Date.parse(job.lifecycle ? job.lifecycle.lastVerifiedAt ?? "" : job.discoveredAt);
    const saved = Date.parse(job.lifecycle?.firstSavedAt ?? "");
    const boundaries = [expiry];
    if (Number.isFinite(observed) && observed > 0) {
      boundaries.push(observed - 300_000, observed + reviewMaxAgeDays * 86_400_000);
    }
    if (Number.isFinite(saved)) boundaries.push(saved, saved + newOfferDays * 86_400_000);
    for (const boundary of boundaries) {
      if (boundary > time && boundary < next) next = boundary;
    }
  }
  return Number.isFinite(next) ? next : null;
}
