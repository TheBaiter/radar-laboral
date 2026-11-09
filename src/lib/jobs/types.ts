import { z } from "zod";

export const workModeSchema = z.enum(["Remoto", "Híbrido", "Presencial", "No informado"]);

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
});

export type Job = z.infer<typeof jobSchema>;

export type DataOrigin = "supabase" | "fixture" | "fallback";
