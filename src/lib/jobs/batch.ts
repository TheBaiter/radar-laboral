import { z } from "zod";
import { dedupeJobs } from "./normalize";
import { dateTimeSchema, jobSchema, workModeSchema, type Job } from "./types";

const nonEmptyText = z.string().trim().min(1);

/**
 * Defines the versioned hand-off between collection and agent preprocessing.
 * The envelope is intentionally independent from the filesystem and database.
 */
export const jobBatchSchema = z.object({
  version: z.literal(1),
  mode: z.enum(["agent-input", "agent-processed"]),
  generatedAt: dateTimeSchema,
  jobs: z.array(z.unknown()),
});

/**
 * Defines the minimum job fields accepted from a provider or an agent batch.
 * Unknown fields are ignored so agent annotations can evolve without changing
 * the persistence contract until they become part of the product model.
 */
export const jobBatchItemSchema = z.object({
  id: nonEmptyText.optional(),
  externalId: nonEmptyText,
  source: nonEmptyText,
  sourceLabel: nonEmptyText,
  title: nonEmptyText,
  company: nonEmptyText,
  location: nonEmptyText.default("No informado"),
  workMode: workModeSchema.default("No informado"),
  salary: z.string().nullable().default(null),
  postedAt: dateTimeSchema.default("1970-01-01T00:00:00.000Z"),
  discoveredAt: dateTimeSchema.default("1970-01-01T00:00:00.000Z"),
  url: z.string().url(),
  description: z.string().transform((value) => value.trim()).default(""),
  tags: z.array(nonEmptyText).default([]),
  matchScore: z.number().min(0).max(100).default(0),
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

export type PrepareJobBatchOptions = {
  allowLegacy?: boolean;
};

/**
 * Creates a versioned batch for the manual collector to hand to the agent.
 * A supplied timestamp makes tests and replayable runs deterministic.
 */
export function createJobBatch(jobs: unknown[], mode: JobBatchMode, generatedAt = new Date().toISOString()): JobBatch {
  return jobBatchSchema.parse({ version: 1, mode, generatedAt, jobs });
}

/**
 * Guards persistence entry points from accepting an unreviewed collection.
 */
export function assertAgentProcessed(mode: JobBatchMode): void {
  if (mode !== "agent-processed") throw new Error("El lote debe indicar mode=agent-processed despues de la revision contextual");
}

/**
 * Validates, normalizes, and deduplicates an agent batch before persistence.
 * Legacy `{ jobs }` input remains supported for existing local workflows.
 */
export function prepareJobBatch(input: unknown, options: PrepareJobBatchOptions = {}): PreparedJobBatch {
  const modern = jobBatchSchema.safeParse(input);

  let envelope: JobBatch;
  if (modern.success) envelope = modern.data;
  else {
    const looksVersioned = typeof input === "object" && input !== null && ["version", "mode", "generatedAt"].some((key) => Object.prototype.hasOwnProperty.call(input, key));
    if (looksVersioned) throw new Error("Lote invalido: se esperaba un sobre versionado o un objeto con jobs");
    if (options.allowLegacy === false) throw new Error("Lote invalido: agent:ingest requiere un sobre versionado con mode=agent-processed");
    const legacy = legacyBatchSchema.safeParse(input);
    if (!legacy || !legacy.success) throw new Error("Lote invalido: se esperaba un sobre versionado o un objeto con jobs");
    envelope = { version: 1, mode: "agent-processed", generatedAt: new Date().toISOString(), jobs: legacy.data.jobs };
  }
  const validJobs = envelope.jobs.flatMap((candidate) => {
    const parsed = jobBatchItemSchema.safeParse(candidate);
    return parsed.success ? [parsed.data] : [];
  });

  if (validJobs.length === 0) {
    throw new Error("Lote invalido: no contiene postulaciones validas");
  }

  const jobs = validJobs.map((job): Job => jobSchema.parse({
    ...job,
    id: job.id ?? `${job.source}:${job.externalId}`,
    isFixture: true,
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
