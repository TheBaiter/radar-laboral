import { randomUUID } from "node:crypto";
import { z } from "zod";
import { mergeKnownFacts, reviewMaxAgeDays, unknownPublication } from "./catalog-lifecycle";
import { canonicalizeUrl } from "./normalize";
import { normalizeReviewedOffer, reviewedOfferSchema } from "./reviewed-import";
import { updateLocalCatalog, type LocalCatalogState } from "./local-store";
import { jobSchema, type Job } from "./types";
import { matchesRemovedOffer } from "./removed-offers";

export const radarMaxItems = 500;
export const radarMaxBytes = 4_000_000;
const observationSchema = z.string().datetime({ offset: true });
const radarOfferSchema = reviewedOfferSchema.extend({
  salary: z.string().trim().min(1).max(200).optional(),
  summary: z.string().trim().min(1).max(2000).optional(),
  expiresAt: observationSchema.nullable().optional(),
  reviewedAt: observationSchema.optional(),
}).strict();

export const radarBatchSchema = z.object({
  version: z.literal(1),
  kind: z.literal("radar-offers"),
  reviewedAt: observationSchema,
  offers: z.array(radarOfferSchema).min(1).max(radarMaxItems),
}).strict();

type RadarOffer = z.infer<typeof radarOfferSchema>;
type RadarBatch = z.infer<typeof radarBatchSchema>;
type Outcome = "inserted" | "refreshed" | "duplicate" | "not-found" | "conflict" | "outdated" | "expired" | "removed";
type Receipt = {
  index: number; url: string; outcome: Outcome; id: string | null;
  firstSavedAt: string | null; firstObservedAt: string | null; lastVerifiedAt: string | null;
};

/** Validate the entire batch before any write; the supplied review time is external evidence. */
export function parseRadarBatch(input: unknown, now = new Date()): RadarBatch {
  const batch = radarBatchSchema.parse(input);
  const checkReview = (value: string) => {
    const reviewed = Date.parse(value);
    if (reviewed > now.valueOf() + 300_000) throw new Error("FUTURE_REVIEW");
    if (now.valueOf() - reviewed >= reviewMaxAgeDays * 86_400_000) throw new Error("STALE_REVIEW");
    return reviewed;
  };
  checkReview(batch.reviewedAt);
  for (const offer of batch.offers) {
    const reviewed = checkReview(offer.reviewedAt ?? batch.reviewedAt);
    if (offer.postedAt && Date.parse(offer.postedAt) > reviewed + 300_000) throw new Error("FUTURE_PUBLICATION");
  }
  return batch;
}

function urlIndex(state: Pick<LocalCatalogState, "jobs" | "sourceLinks">) {
  const index = new Map<string, Set<string>>();
  const add = (url: string, id: string) => {
    const key = canonicalizeUrl(url);
    const ids = index.get(key) ?? new Set<string>();
    ids.add(id);
    index.set(key, ids);
  };
  state.jobs.forEach((job) => add(job.url, job.id));
  state.sourceLinks.forEach((link) => add(link.sourceUrl, link.jobId));
  return { index, add };
}

function makeJob(offer: RadarOffer, reviewedAt: string, now: string): Job {
  const facts = normalizeReviewedOffer(offer, reviewedAt);
  return jobSchema.parse({
    ...facts,
    id: facts.source + ":" + facts.externalId,
    salary: offer.salary ?? null,
    description: offer.summary ?? "",
    isFixture: false,
    lifecycle: { firstSavedAt: now, lastVerifiedAt: reviewedAt,
      expiresAt: offer.expiresAt ? new Date(offer.expiresAt).toISOString() : null, closedAt: null },
  });
}

/** Explicit save rejects an existing URL; refresh is a separate, newer observation of that same identity. */
export async function saveRadarBatch(input: unknown, operation: "save" | "refresh", now = new Date()) {
  const batch = parseRadarBatch(input, now);
  const batchReviewedAt = new Date(batch.reviewedAt).toISOString();
  const timestamp = now.toISOString();
  const rows: Receipt[] = [];
  const expected = new Map<string, { job: Job; link: LocalCatalogState["sourceLinks"][number] }>();
  const runId = "radar-import-" + randomUUID();

  const persisted = await updateLocalCatalog((state) => {
    const jobs = [...state.jobs];
    const sourceLinks = [...state.sourceLinks];
    const byId = new Map(jobs.map((job, index) => [job.id, index]));
    const urls = urlIndex(state);
    batch.offers.forEach((offer, index) => {
      const reviewedAt = new Date(offer.reviewedAt ?? batchReviewedAt).toISOString();
      const incoming = makeJob(offer, reviewedAt, timestamp);
      const url = incoming.url;
      const removed = matchesRemovedOffer(state.removedOffers, incoming);
      if (removed) {
        rows.push({ index, url, outcome: "removed", id: removed.id, firstSavedAt: removed.firstSavedAt,
          firstObservedAt: null, lastVerifiedAt: null });
        return;
      }
      const matches = urls.index.get(url) ?? new Set<string>();
      const positions = [...matches].map((id) => byId.get(id));
      const position = positions.length === 1 ? positions[0] : undefined;
      const existing = position === undefined ? undefined : jobs[position];
      const receipt = (outcome: Outcome, job?: Job) => rows.push({
        index, url, outcome, id: job?.id ?? null,
        firstSavedAt: job?.lifecycle?.firstSavedAt ?? null,
        firstObservedAt: job?.discoveredAt && job.discoveredAt !== unknownPublication ? job.discoveredAt : null,
        lastVerifiedAt: job?.lifecycle?.lastVerifiedAt ?? null,
      });
      if (matches.size > 1 || (matches.size > 0 && !existing) ||
          (!existing && byId.has(incoming.id))) { receipt("conflict"); return; }
      if (existing && (operation === "save" || expected.has(existing.id))) { receipt("duplicate", existing); return; }
      if (operation === "refresh" && (!existing || position === undefined)) { receipt("not-found"); return; }

      const existingLink = sourceLinks.find((item) => item.source === incoming.source && item.externalId === incoming.externalId);
      if (existingLink && existingLink.jobId !== (existing?.id ?? incoming.id)) { receipt("conflict", existing); return; }
      const expiry = offer.expiresAt === undefined ? existing?.lifecycle?.expiresAt ?? null : offer.expiresAt ? new Date(offer.expiresAt).toISOString() : null;
      if (expiry && Date.parse(expiry) <= now.valueOf()) { receipt("expired", existing); return; }
      let job = incoming;
      if (existing && position !== undefined) {
        const priorObservation = Math.max(Date.parse(existing.lifecycle?.lastVerifiedAt ?? existing.discoveredAt) || 0,
          Date.parse(existing.lifecycle?.closedAt ?? "") || 0);
        if (Date.parse(reviewedAt) <= priorObservation) { receipt("outdated", existing); return; }
        job = {
          ...mergeKnownFacts(existing, incoming),
          source: existing.source, sourceLabel: existing.sourceLabel, externalId: existing.externalId, url: existing.url,
          lifecycle: { firstSavedAt: existing.lifecycle?.firstSavedAt ?? null, lastVerifiedAt: reviewedAt,
            expiresAt: expiry, closedAt: null },
        };
        jobs[position] = job;
      } else {
        byId.set(job.id, jobs.length);
        jobs.push(job);
      }
      urls.add(url, job.id);
      const link = { jobId: job.id, source: incoming.source, externalId: incoming.externalId,
        sourceUrl: url, lastSeenAt: reviewedAt };
      const linkIndex = sourceLinks.findIndex((item) => item.source === link.source && item.externalId === link.externalId);
      if (linkIndex >= 0) sourceLinks[linkIndex] = link;
      else sourceLinks.push(link);
      expected.set(job.id, { job, link });
      receipt(existing ? "refreshed" : "inserted", job);
    });
    if (!expected.size) return state;
    const sourceRun: LocalCatalogState["sourceRuns"][number] = {
      id: runId, source: "manual-review", sourceLabel: "Importacion del agente", status: "completed",
      startedAt: timestamp, finishedAt: new Date().toISOString(), fetchedCount: rows.length,
      insertedCount: rows.filter((row) => row.outcome === "inserted").length,
      updatedCount: rows.filter((row) => row.outcome === "refreshed").length,
      errorCount: rows.filter((row) => !["inserted", "refreshed", "duplicate"].includes(row.outcome)).length,
      errorMessage: null, criteria: { operation, reviewedAt: batchReviewedAt, rejected: rows.filter((row) => !["inserted", "refreshed"].includes(row.outcome)).length },
    };
    return { ...state, jobs, sourceLinks, sourceRuns: [...state.sourceRuns, sourceRun].slice(-500) };
  });

  // Verify the on-disk snapshot read under the transaction lock.
  for (const [id, { job, link: expectedLink }] of expected) {
    const actual = persisted?.jobs.find((item) => item.id === id);
    if (!actual || JSON.stringify(jobSchema.parse(actual)) !== JSON.stringify(jobSchema.parse(job))) {
      throw new Error("READBACK_MISMATCH");
    }
    const link = persisted?.sourceLinks.some((item) => item.jobId === id && item.source === expectedLink.source &&
      item.externalId === expectedLink.externalId && item.sourceUrl === expectedLink.sourceUrl && item.lastSeenAt === expectedLink.lastSeenAt);
    if (!link) throw new Error("READBACK_MISMATCH");
  }
  if (expected.size && !persisted?.sourceRuns.some((run) => run.id === runId)) throw new Error("READBACK_MISMATCH");
  const written = rows.filter((row) => row.outcome === "inserted" || row.outcome === "refreshed").length;
  return { version: 1, operation, received: rows.length, written,
    rejected: rows.length - written, readbackVerified: expected.size, runId: expected.size ? runId : null, rows };
}

/** Lookup canonical URL (including known source aliases) or exact internal ID. */
export function findRadarJob(state: LocalCatalogState | null, key: string): Job | undefined {
  if (!state) return undefined;
  const direct = state.jobs.find((job) => job.id === key);
  if (direct) return direct;
  const matches = urlIndex(state).index.get(canonicalizeUrl(key));
  if (!matches?.size) return undefined;
  if (matches.size > 1) throw new Error("IDENTITY_CONFLICT");
  return state.jobs.find((job) => matches.has(job.id));
}

/** Closure is externally reported, never inferred from age or an inaccessible website. */
export async function closeRadarJob(key: string, now = new Date()) {
  let changed = false;
  const result = await updateLocalCatalog((state) => {
    const job = findRadarJob(state, key);
    if (!job || job.lifecycle?.closedAt) return state;
    const closed: Job = { ...job, lifecycle: {
      firstSavedAt: job.lifecycle?.firstSavedAt ?? null,
      lastVerifiedAt: job.lifecycle?.lastVerifiedAt ?? null,
      expiresAt: job.lifecycle?.expiresAt ?? null,
      closedAt: now.toISOString(),
    } };
    changed = true;
    return { ...state, jobs: state.jobs.map((item) => item.id === job.id ? closed : item) };
  });
  const closed = findRadarJob(result, key);
  if (!closed) {
    if (changed) throw new Error("READBACK_MISMATCH");
    return { version: 1, operation: "close", outcome: "not-found" };
  }
  if (!closed.lifecycle?.closedAt || (changed && closed.lifecycle.closedAt !== now.toISOString())) throw new Error("READBACK_MISMATCH");
  return { version: 1, operation: "close", outcome: changed ? "closed" : "already-closed",
    id: closed.id, url: closed.url, closedAt: closed.lifecycle.closedAt, readbackVerified: 1 };
}
