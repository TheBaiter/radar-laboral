import { z } from "zod";
import { workModeSchema } from "./types";

export const collectionSourceSchema = z.enum([
  "remotive",
  "jobicy",
  "remoteok",
  "himalayas",
  "getonbrd",
  "linkedin",
]);

export const collectionMethodSchema = z.enum(["api", "authorized-scraping", "apify"]);
export const collectionModeSchema = z.enum(["selected-sources", "all-enabled"]);
export const collectionProviderSchema = z.enum(["native", "apify"]);

const stringListSchema = z.array(z.string().trim().min(1).max(80)).max(20)
  .transform((values) => [...new Set(values)]);

const providerOptionsSchema = z.object({
  apify: z.object({
    actorId: z.string().trim().min(1).max(200).optional(),
    source: collectionSourceSchema.optional(),
  }).strict().optional(),
}).strict();

export const defaultCollectionSources = ["remotive", "jobicy", "remoteok", "himalayas", "getonbrd"] as const;

/**
 * Versioned technical search input shared by the CLI and future local server handlers.
 * It contains no identity, CV, application, or external-agent data.
 */
const rawSearchCriteriaSchema = z.object({
  version: z.literal(1),
  query: z.string().trim().min(1).max(120).optional(),
  keywords: stringListSchema.default([]),
  locations: stringListSchema.default([]),
  workModes: z.array(workModeSchema).max(4).default([]),
  limit: z.number().int().min(1).max(100).default(25),
  sourceMode: collectionModeSchema.default("all-enabled"),
  sources: z.array(collectionSourceSchema).min(1).max(20).optional(),
  methods: z.array(collectionMethodSchema).min(1).max(3).default(["api"]),
  providerOptions: providerOptionsSchema.default({}),
}).strict().superRefine((criteria, context) => {
  if (criteria.sourceMode === "all-enabled" && criteria.sources !== undefined) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["sources"], message: "sources solo se puede usar con sourceMode=selected-sources" });
  }
  if (criteria.sourceMode === "selected-sources" && (!criteria.sources || criteria.sources.length === 0)) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["sources"], message: "selected-sources requiere una lista explicita y no vacia de sources" });
  }
});

export const searchCriteriaSchema = rawSearchCriteriaSchema.transform((criteria) => ({
  ...criteria,
  sources: criteria.sources ?? [...defaultCollectionSources],
}));

export type CollectionSource = z.infer<typeof collectionSourceSchema>;
export type CollectionMethod = z.infer<typeof collectionMethodSchema>;
export type CollectionMode = z.infer<typeof collectionModeSchema>;
export type CollectionProvider = z.infer<typeof collectionProviderSchema>;
export type SearchCriteria = z.infer<typeof searchCriteriaSchema>;
export type SearchFilterField = "keywords" | "locations" | "workModes";

/** Parses the public search contract before any connector or persistence side effect. */
export function parseSearchCriteria(input: unknown): SearchCriteria {
  const parsed = searchCriteriaSchema.safeParse(input);
  if (!parsed.success) throw new Error(`Configuracion de busqueda invalida: ${parsed.error.message}`);
  return parsed.data;
}
