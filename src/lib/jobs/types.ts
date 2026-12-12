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
  isNew: z.boolean(),
  isFixture: z.boolean(),
  // Optional for legacy catalogs: never invent a first-save or verification date.
  lifecycle: z.object({
    firstSavedAt: z.string().datetime().nullable(),
    lastVerifiedAt: z.string().datetime().nullable(),
    expiresAt: z.string().datetime().nullable(),
    closedAt: z.string().datetime().nullable(),
  }).strict().optional(),
});

export type Job = z.infer<typeof jobSchema> & { catalogStatus?: import("./catalog-lifecycle").CatalogStatus };

export type DataOrigin = "local" | "supabase" | "demo" | "fallback";
