import demoPayload from "../../../data/demo/jobs.json";
import { z } from "zod";
import { dedupeJobs } from "./normalize";
import { jobSchema, workModeSchema, type Job } from "./types";

export const demoDatasetSchema = z.object({
  version: z.literal(1),
  mode: z.literal("demo"),
  generatedAt: z.string().datetime(),
  jobs: z.array(jobSchema),
});

export const demoJobInputSchema = z.object({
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
  matchScore: z.number().min(0).max(100).default(0),
  isNew: z.boolean().default(false),
});

export type DemoDataset = z.infer<typeof demoDatasetSchema>;
export type DemoJobInput = z.infer<typeof demoJobInputSchema>;

const parsedPayload = demoDatasetSchema.safeParse(demoPayload);

if (!parsedPayload.success) {
  throw new Error(`Dataset demo inválido: ${parsedPayload.error.message}`);
}

export const demoDataset: DemoDataset = parsedPayload.data;
export const demoJobs: Job[] = dedupeJobs(demoDataset.jobs);
