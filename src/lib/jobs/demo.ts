import demoPayload from "../../../data/demo/jobs.json";
import { z } from "zod";
import { dedupeJobs } from "./normalize";
import { jobBatchItemSchema, type JobBatchItem, prepareJobBatch } from "./batch";
import { jobSchema, type Job } from "./types";

export const demoDatasetSchema = z.object({
  version: z.literal(1),
  mode: z.literal("demo"),
  generatedAt: z.string().datetime(),
  jobs: z.array(jobSchema),
});

export const demoJobInputSchema = jobBatchItemSchema;

export type DemoDataset = z.infer<typeof demoDatasetSchema>;
export type DemoJobInput = JobBatchItem;
export { prepareJobBatch };

const parsedPayload = demoDatasetSchema.safeParse(demoPayload);

if (!parsedPayload.success) {
  throw new Error(`Dataset demo inválido: ${parsedPayload.error.message}`);
}

export const demoDataset: DemoDataset = parsedPayload.data;
export const demoJobs: Job[] = dedupeJobs(demoDataset.jobs);
