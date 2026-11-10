import { z } from "zod";

export const workModeSchema = z.enum(["Remoto", "Híbrido", "Presencial", "No informado"]);
const nonEmptyText = z.string().trim().min(1);
function normalizeDateTimeInput(value: unknown): unknown {
  if (typeof value !== "string") return value;
  const text = value.trim();
  const withoutOffset = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?$/;
  const candidate = withoutOffset.test(text) ? `${text}Z` : text;
  const parsed = new Date(candidate);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString();
}

export const dateTimeSchema = z.preprocess(normalizeDateTimeInput, z.string().datetime({ offset: true }));

export const jobSchema = z.object({
  id: nonEmptyText,
  externalId: nonEmptyText,
  source: nonEmptyText,
  sourceLabel: nonEmptyText,
  title: nonEmptyText,
  company: nonEmptyText,
  location: nonEmptyText,
  workMode: workModeSchema,
  salary: z.string().nullable(),
  postedAt: dateTimeSchema,
  discoveredAt: dateTimeSchema,
  url: z.string().url(),
  description: z.string(),
  tags: z.array(z.string()),
  matchScore: z.number().min(0).max(100),
  isNew: z.boolean(),
  isFixture: z.boolean(),
});

export type Job = z.infer<typeof jobSchema>;

export type DataOrigin = "supabase" | "demo" | "fallback";
