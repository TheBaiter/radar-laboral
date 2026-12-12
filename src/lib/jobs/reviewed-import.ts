import { createHash } from "node:crypto";
import { z } from "zod";
import { prepareJobBatch, createJobBatch } from "./batch";
import { canonicalizeUrl, normalizeText } from "./normalize";
import { workModeSchema, type Job } from "./types";
import { unknownPublication } from "./catalog-lifecycle";

const MAX_REVIEWED_OFFERS = 50;
export const manualReviewSource = "manual-review";

const httpsOriginalUrlSchema = z.string().url().max(2048).refine((value) => {
  try {
    const url = new URL(value);
    const secretParameter = [...url.searchParams.keys()].some((key) =>
      /^(token|auth|authorization|access_token|id_token|jwt|session|api_key|apikey|signature|code)$/i.test(key));
    return url.protocol === "https:" && !url.username && !url.password && !secretParameter &&
      !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) &&
      !url.hostname.endsWith(".localhost") && !url.hostname.endsWith(".local");
  } catch { return false; }
}, "Se requiere un enlace HTTPS público sin credenciales");

export const reviewedOfferSchema = z.object({
  url: httpsOriginalUrlSchema,
  title: z.string().trim().min(2).max(180),
  company: z.string().trim().min(2).max(180),
  location: z.string().trim().min(1).max(140).optional(),
  workMode: workModeSchema.optional(),
  postedAt: z.string().datetime({ offset: true }).optional(),
  tags: z.array(z.string().trim().min(1).max(45)).max(10).optional(),
}).strict();

/**
 * User-supplied metadata, not a claim that Radar or an agent scraped the website.
 * Private fields, page bodies, arbitrary annotations and external actions are rejected.
 */
export const reviewedOfferInputSchema = z.object({
  version: z.literal(1),
  kind: z.literal("human-reviewed-offers"),
  reviewedAt: z.string().datetime({ offset: true }),
  offers: z.array(reviewedOfferSchema).min(1).max(MAX_REVIEWED_OFFERS),
}).strict();

export type ReviewedOfferInput = z.infer<typeof reviewedOfferInputSchema>;
export type PreparedReviewedOffers = {
  jobs: Job[];
  received: number;
  unique: number;
  duplicates: number;
  sourceHosts: string[];
  reviewedAt: string;
};

/** Shared offline normalization for reviewed public facts. */
export function normalizeReviewedOffer(item: z.infer<typeof reviewedOfferSchema>, reviewedAt: string) {
    const url = canonicalizeUrl(item.url);
    return {
      externalId: createHash("sha256").update(url).digest("hex"),
      source: manualReviewSource,
      sourceLabel: "Revisión manual (sin extracción automática)",
      title: normalizeText(item.title),
      company: normalizeText(item.company),
      location: normalizeText(item.location ?? "No informado"),
      workMode: item.workMode ?? "No informado",
      salary: null,
      postedAt: item.postedAt ? new Date(item.postedAt).toISOString() : unknownPublication,
      discoveredAt: reviewedAt,
      url,
      description: "",
      tags: item.tags ?? [],
      isNew: false,
    };
}


/**
 * Convert manually supplied, minimal facts into the existing collected-batch
 * contract; NEVER visit, parse HTML, authenticate to, or automate the supplied URLs.
 * 'reviewedAt' records the supplied review time, not independent verification.
 */
export function prepareReviewedOffers(input: unknown, now = new Date()): PreparedReviewedOffers {
  const parsed = reviewedOfferInputSchema.parse(input);
  const reviewedAt = new Date(parsed.reviewedAt).toISOString();
  if (Date.parse(reviewedAt) > now.valueOf() + 5 * 60_000) {
    throw new Error("La fecha de revisión no puede estar en el futuro");
  }
  for (const item of parsed.offers) {
    if (item.postedAt && Date.parse(item.postedAt) > Date.parse(reviewedAt) + 5 * 60_000) {
      throw new Error("La fecha de publicación no puede ser posterior a la revisión");
    }
  }

  const minimalJobs = parsed.offers.map((item) => normalizeReviewedOffer(item, reviewedAt));
  const prepared = prepareJobBatch(createJobBatch(minimalJobs, "collected", reviewedAt));
  return {
    jobs: prepared.jobs,
    received: prepared.received,
    unique: prepared.jobs.length,
    duplicates: prepared.duplicates,
    sourceHosts: [...new Set(prepared.jobs.map((job) => new URL(job.url).hostname))].sort(),
    reviewedAt,
  };
}
