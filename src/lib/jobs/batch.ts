import { z } from "zod";
import { dedupeJobs } from "./normalize";
import { jobSchema, workModeSchema, type Job } from "./types";

/**
 * Defines the versioned hand-off for a manually collected offer batch.
 * Legacy agent labels remain readable only for backwards compatibility.
 */
export const jobBatchSchema = z.object({
  version: z.literal(1),
  mode: z.enum(["collected", "demo", "agent-input", "agent-processed"]),
  generatedAt: z.string().datetime(),
  jobs: z.array(z.unknown()),
});

/**
 * Defines the minimum offer fields accepted from a provider or legacy batch.
 * Unknown private annotations are ignored at the catalog boundary.
 */
export const jobBatchItemSchema = z.object({
  id: z.string().min(1).optional(),
  externalId: z.string().min(1),
  source: z.string().min(1),
  sourceLabel: z.string().min(1),
  title: z.string().min(1),
  company: z.string().min(1),
  location: z.string().min(1).default("No informado"),
  workMode: workModeSchema.default("No informado"),
  salary: z.string().nullable().default(null),
  postedAt: z.string().datetime().default("1970-01-01T00:00:00.000Z"),
  discoveredAt: z.string().datetime().default("1970-01-01T00:00:00.000Z"),
  url: z.string().url(),
  description: z.string().default(""),
  tags: z.array(z.string()).default([]),
  isNew: z.boolean().default(false),
});

const legacyBatchSchema = z.object({ jobs: z.array(z.unknown()).min(1) });

export type JobBatch = z.infer<typeof jobBatchSchema>;
export type JobBatchMode = JobBatch["mode"];
export type JobBatchItem = z.infer<typeof jobBatchItemSchema>;

export type PreparedJobBatch = {
  mode: JobBatchMode;
  jobs: Job[];
  received: number;
  valid: number;
  discarded: number;
  duplicates: number;
};

/**
 * Creates a versioned batch for a manual catalog collection.
 * A supplied timestamp makes tests and replayable runs deterministic.
 */
export function createJobBatch(jobs: unknown[], mode: Extract<JobBatchMode, "collected" | "demo"> = "collected", generatedAt = new Date().toISOString()): JobBatch {
  return jobBatchSchema.parse({ version: 1, mode, generatedAt, jobs });
}

/**
 * Validates, normalizes, and deduplicates a catalog batch before persistence.
 * Legacy `{ jobs }` input remains supported for existing local workflows.
 */
export function prepareJobBatch(input: unknown): PreparedJobBatch {
  const modern = jobBatchSchema.safeParse(input);
  // A malformed modern envelope must never be reinterpreted as a legacy batch.
  if (!modern.success && input !== null && typeof input === "object" &&
      ("version" in input || "mode" in input || "generatedAt" in input)) {
    throw new Error("Lote versionado invalido: no se permite convertirlo a lote legado");
  }
  const legacy = modern.success ? null : legacyBatchSchema.safeParse(input);

  let envelope: JobBatch;
  if (modern.success) envelope = modern.data;
  else {
    if (!legacy || !legacy.success) throw new Error("Lote invalido: se esperaba un sobre versionado o un objeto con jobs");
    envelope = { version: 1, mode: "collected", generatedAt: new Date().toISOString(), jobs: legacy.data.jobs };
  }
  const validJobs = envelope.jobs.flatMap((candidate) => {
    const parsed = jobBatchItemSchema.safeParse(candidate);
    return parsed.success ? [parsed.data] : [];
  });

  if (validJobs.length === 0) {
    throw new Error("Lote invalido: no contiene ofertas validas");
  }

  const jobs = validJobs.map((job): Job => jobSchema.parse({
    ...job,
    id: job.id ?? `${job.source}:${job.externalId}`,
    isFixture: envelope.mode === "demo",
  }));
  const unique = dedupeJobs(jobs);

  return {
    mode: envelope.mode,
    jobs: unique,
    received: envelope.jobs.length,
    valid: jobs.length,
    discarded: envelope.jobs.length - jobs.length,
    duplicates: jobs.length - unique.length,
  };
}
