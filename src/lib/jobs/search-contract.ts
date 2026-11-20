import { z } from "zod";
import { workModeSchema } from "./types";
import { resolveVerifiedAtsBoard } from "./verified-ats-boards";
import { localEmployerIdSchema } from "./local-employer-sources";

export const collectionSourceSchema = z.enum([
  "remotive",
  "jobicy",
  "remoteok",
  "himalayas",
  "getonbrd",
  "greenhouse",
  "lever",
  "ashby",
  "local-web",
  "linkedin",
]);

export const collectionMethodSchema = z.enum(["api", "authorized-scraping", "apify"]);
export const collectionModeSchema = z.enum(["selected-sources", "all-enabled"]);
export const collectionProviderSchema = z.enum(["native", "apify"]);

const stringListSchema = z.array(z.string().trim().min(1).max(80)).max(20)
  .transform((values) => [...new Set(values)]);

export const atsBoardConfigSchema = z.object({
  source: z.enum(["greenhouse", "lever", "ashby"]),
  board: z.string().trim().regex(/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/, "Identificador de tablero invalido"),
  region: z.enum(["eu"]).optional(),
}).strict().superRefine((value, ctx) => {
  if (value.region && value.source !== "lever") ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["region"], message: "Solo Lever admite region eu" });
});
export type AtsBoardConfig = z.infer<typeof atsBoardConfigSchema>;

/** Parses explicit, fixed-host ATS company boards (one per comma or newline). */
export function parseAtsBoardReferences(references: readonly string[]): AtsBoardConfig[] {
  if (references.length > 20) throw new Error("Maximo 20 tableros por busqueda");
  const seen = new Set<string>();
  const result: AtsBoardConfig[] = [];
  for (const input of references) {
    const match = /^(verified|greenhouse|lever|lever-eu|ashby):([A-Za-z0-9][A-Za-z0-9_-]{0,79})$/.exec(input.trim());
    if (!match) throw new Error(`Tablero ATS invalido: ${input}. Formato: verified:id, greenhouse:slug, lever:slug, lever-eu:slug o ashby:slug`);
    const resolved = match[1] === "verified" ? resolveVerifiedAtsBoard(match[2]) : { source: match[1] === "lever-eu" ? "lever" : match[1], board: match[2] };
    const board = atsBoardConfigSchema.parse({
      source: resolved.source,
      board: resolved.board,
      ...(match[1] === "lever-eu" ? { region: "eu" } : {}),
    });
    const key = `${board.source}:${board.region ?? "global"}:${board.board.toLowerCase()}`;
    if (!seen.has(key)) { seen.add(key); result.push(board); }
  }
  return result;
}

const providerOptionsSchema = z.object({
  atsBoards: z.array(atsBoardConfigSchema).max(20).optional(),
  localEmployerIds: z.array(localEmployerIdSchema).max(20).optional(),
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
  if (criteria.providerOptions?.atsBoards) {
    const keys = criteria.providerOptions.atsBoards.map((board) => `${board.source}:${board.region ?? "global"}:${board.board.toLowerCase()}`);
    if (new Set(keys).size !== keys.length) context.addIssue({ code: z.ZodIssueCode.custom, path: ["providerOptions", "atsBoards"], message: "Tableros duplicados" });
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
