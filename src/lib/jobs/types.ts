import { z } from "zod";

export const workModeSchema = z.enum(["Remoto", "Híbrido", "Presencial", "No informado"]);

/** Agent assessment of a real vacancy, not a score invented by a scraper. */
export const jobEvaluationSchema = z.object({
  status: z.enum(["recommended", "needs_review", "not_suitable"]),
  score: z.number().int().min(0).max(100).nullable(),
  reasons: z.array(z.string().min(3)).min(1).max(12),
  concerns: z.array(z.string().min(3)).max(12).default([]),
  unknowns: z.array(z.string().min(3)).max(12).default([]),
  assessedAt: z.string().datetime(),
  profileVersion: z.string().min(1).max(80),
}).strict();

export const jobSchema = z.object({
  id: z.string(),
  externalId: z.string(),
  source: z.string(),
  sourceLabel: z.string(),
  title: z.string(),
  company: z.string(),
  location: z.string(),
  workMode: workModeSchema,
  salary: z.string().nullable(),
  postedAt: z.string(),
  discoveredAt: z.string(),
  url: z.string().url(),
  description: z.string(),
  tags: z.array(z.string()),
  matchScore: z.number().min(0).max(100),
  isNew: z.boolean(),
  isFixture: z.boolean(),
  evaluation: jobEvaluationSchema.nullable().default(null),
});

export type Job = z.infer<typeof jobSchema>;

export type DataOrigin = "supabase" | "demo" | "fallback";
