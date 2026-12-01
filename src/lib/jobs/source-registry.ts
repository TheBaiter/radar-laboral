import sourceCatalog from "../../../Agent/data/job-source-catalog.json";
import { z } from "zod";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha invalida");
const sourceTagSchema = z.string().regex(/^[a-z0-9][a-z0-9-]{1,39}$/, "Tag invalido");
const sourcePurposeSchema = z.string().trim().min(8).max(240);
const candidateOriginSchema = z.enum(["user-provided-image", "user-provided-directory"]);
const candidateSourceTypeSchema = z.enum(["consultora", "empresa", "portal", "publico_universitario", "remoto_freelance"]);

function normalizeSourceUrl(value: string): string {
  const target = new URL(value);
  target.hash = "";
  return target.toString().replace(/\/$/, "");
}

/** Accepts only public HTTPS URLs without credentials, private hosts, or secret-like query keys. */
export const publicSourceUrlSchema = z.string().trim().url().superRefine((value, context) => {
  const target = new URL(value);
  if (target.protocol !== "https:") {
    context.addIssue({ code: z.ZodIssueCode.custom, message: "La URL de fuente debe usar HTTPS" });
  }
  if (target.username || target.password) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: "La URL de fuente no puede contener credenciales" });
  }
  if (/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(target.hostname) || target.hostname.endsWith(".local")) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: "La URL de fuente no puede apuntar a un host privado" });
  }
  for (const key of target.searchParams.keys()) {
    if (/(token|secret|password|credential|api[_-]?key|access[_-]?token)/i.test(key)) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: "La URL de fuente no puede contener tokens en la query" });
      break;
    }
  }
});

const directoryEvidenceSchema = z.object({
  country: z.string().trim().min(1).max(80),
  sourceType: candidateSourceTypeSchema,
  sourceDescription: z.string().trim().min(1).max(240),
  discoverySource: publicSourceUrlSchema.optional(),
  verification: z.string().trim().min(1).max(80),
}).strict();

const sourceStatusSchema = z.enum([
  "existing-runtime-source",
  "candidate-manual-review",
  "lead-only",
  "registry-template",
  "verified-company-ats",
  "verified-but-bounded",
]);

const catalogUseSchema = z.enum(["eligible-after-validation", "manual-review-only", "lead-only"]);
const sourceEntrySchema = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,79}$/),
  name: z.string().trim().min(1).max(120),
  kind: z.string().trim().min(1).max(80),
  status: sourceStatusSchema,
  catalogUse: catalogUseSchema,
  searchUrl: publicSourceUrlSchema,
  machineUrl: publicSourceUrlSchema.optional(),
  secondaryUrl: publicSourceUrlSchema.optional(),
  tertiaryUrl: publicSourceUrlSchema.optional(),
  access: z.string().trim().min(1).max(80),
  profiles: z.array(z.string().regex(/^[a-z0-9][a-z0-9-]{1,79}$/)).min(1).max(10),
  purpose: sourcePurposeSchema,
  tags: z.array(sourceTagSchema).min(1).max(16),
  verification: z.object({
    verifiedOn: dateSchema,
    observedStatus: z.number().int().min(200).max(299),
    note: z.string().trim().min(1).max(240),
  }).strict().optional(),
  notes: z.string().trim().min(1).max(400).optional(),
  directoryEvidence: directoryEvidenceSchema.optional(),
}).strict();

const candidateSourceEntrySchema = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,79}$/),
  name: z.string().trim().min(1).max(120),
  searchUrl: publicSourceUrlSchema,
  purpose: sourcePurposeSchema,
  tags: z.array(sourceTagSchema).min(1).max(16),
  profiles: z.array(z.string().regex(/^[a-z0-9][a-z0-9-]{1,79}$/)).min(1).max(10),
  eligibilityStatus: z.literal("unverified"),
  status: z.literal("candidate-manual-review"),
  catalogUse: z.literal("manual-review-only"),
  origin: candidateOriginSchema,
  notes: z.string().trim().min(1).max(400),
  country: z.string().trim().min(1).max(80).optional(),
  sourceType: candidateSourceTypeSchema.optional(),
  sourceDescription: z.string().trim().min(1).max(240).optional(),
  discoverySource: publicSourceUrlSchema.optional(),
  verification: z.string().trim().min(1).max(80).optional(),
  directoryEvidence: directoryEvidenceSchema.optional(),
}).strict();

export const jobSourceCatalogSchema = z.object({
  schemaVersion: z.literal(2),
  kind: z.literal("job-source-url-catalog"),
  owner: z.string().trim().min(1).max(120),
  purpose: z.string().trim().min(1).max(240),
  updatedAt: dateSchema,
  privacyBoundary: z.object({
    storedHere: z.array(z.string().trim().min(1)).min(1),
    neverStoredHere: z.array(z.string().trim().min(1)).min(1),
    applicationOwner: z.string().trim().min(1),
  }).strict(),
  searchRules: z.object({
    sourcePriority: z.array(z.string().trim().min(1)).min(1),
    tagVocabulary: z.array(sourceTagSchema).min(1).max(80),
    defaultSearchProfiles: z.array(z.object({
      id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,79}$/),
      label: z.string().trim().min(1),
      locationTerms: z.array(z.string().trim().min(1)).min(1),
      mustConfirmFromOffer: z.literal(true),
    }).strict()).min(1),
    catalogEligibility: z.array(z.string().trim().min(1)).min(1),
    doNotInfer: z.array(z.string().trim().min(1)).min(1),
    restrictedAccess: z.array(z.string().trim().min(1)).min(1),
  }).strict(),
  sourceDirectory: z.object({
    fileName: z.string().trim().min(1).max(160),
    importedOn: dateSchema,
    recordCount: z.number().int().nonnegative(),
    addedCandidateCount: z.number().int().nonnegative(),
    deduplicatedExistingCount: z.number().int().nonnegative(),
    deduplicatedNames: z.array(z.string().trim().min(1).max(120)).min(1),
  }).strict(),
  candidateSources: z.array(candidateSourceEntrySchema).max(1000),
  sources: z.array(sourceEntrySchema).min(1),
}).strict().superRefine((catalog, context) => {
  const ids = catalog.sources.map((source) => source.id);
  if (new Set(ids).size !== ids.length) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["sources"], message: "Las fuentes no pueden repetir id" });
  }

  const urls = catalog.sources.flatMap((source) => [source.searchUrl, source.machineUrl, source.secondaryUrl, source.tertiaryUrl].filter((value): value is string => value !== undefined));
  const normalizedUrls = urls.map(normalizeSourceUrl);
  if (new Set(normalizedUrls).size !== normalizedUrls.length) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["sources"], message: "Las URLs de fuente no pueden repetirse" });
  }

  for (const [index, source] of catalog.sources.entries()) {
    if (["verified-company-ats", "verified-but-bounded"].includes(source.status) && !source.verification) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["sources", index, "verification"], message: "Una fuente verificada requiere evidencia de verificacion" });
    }
  }

  const candidateIds = catalog.candidateSources.map((source) => source.id);
  if (new Set(candidateIds).size !== candidateIds.length) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["candidateSources"], message: "Los candidatos no pueden repetir id" });
  }
  const sourceIdSet = new Set(ids);
  candidateIds.forEach((id, index) => {
    if (sourceIdSet.has(id)) context.addIssue({ code: z.ZodIssueCode.custom, path: ["candidateSources", index, "id"], message: "El id candidato ya existe en fuentes" });
  });

  const candidateUrls = catalog.candidateSources.map((source) => source.searchUrl);
  const normalizedCandidateUrls = candidateUrls.map(normalizeSourceUrl);
  if (new Set(normalizedCandidateUrls).size !== normalizedCandidateUrls.length) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["candidateSources"], message: "Las URLs candidatas no pueden repetirse" });
  }
  const sourceUrlSet = new Set(normalizedUrls);
  normalizedCandidateUrls.forEach((url, index) => {
    if (sourceUrlSet.has(url)) context.addIssue({ code: z.ZodIssueCode.custom, path: ["candidateSources", index, "searchUrl"], message: "La URL candidata ya existe en fuentes" });
  });

  const profileIds = new Set(catalog.searchRules.defaultSearchProfiles.map((profile) => profile.id));
  catalog.sources.forEach((source, index) => {
    source.profiles.forEach((profile, profileIndex) => {
      if (!profileIds.has(profile)) context.addIssue({ code: z.ZodIssueCode.custom, path: ["sources", index, "profiles", profileIndex], message: "El perfil de fuente no existe" });
    });
  });
  catalog.candidateSources.forEach((source, index) => {
    if (source.origin === "user-provided-directory" && (!source.country || !source.sourceType || !source.sourceDescription || !source.verification)) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["candidateSources", index], message: "Un candidato de directorio requiere metadata de procedencia completa" });
    }
    source.profiles.forEach((profile, profileIndex) => {
      if (!profileIds.has(profile)) context.addIssue({ code: z.ZodIssueCode.custom, path: ["candidateSources", index, "profiles", profileIndex], message: "El perfil candidato no existe" });
    });
  });

  const allowedTags = new Set(catalog.searchRules.tagVocabulary);
  catalog.sources.forEach((source, index) => {
    source.tags.forEach((tag, tagIndex) => {
      if (!allowedTags.has(tag)) context.addIssue({ code: z.ZodIssueCode.custom, path: ["sources", index, "tags", tagIndex], message: "El tag de fuente no pertenece al vocabulario" });
    });
  });
  catalog.candidateSources.forEach((source, index) => {
    source.tags.forEach((tag, tagIndex) => {
      if (!allowedTags.has(tag)) context.addIssue({ code: z.ZodIssueCode.custom, path: ["candidateSources", index, "tags", tagIndex], message: "El tag candidato no pertenece al vocabulario" });
    });
  });
});

export type JobSourceCatalog = z.infer<typeof jobSourceCatalogSchema>;

/** Parses the Agent-owned source registry without starting a network request or a collection run. */
export function parseJobSourceCatalog(input: unknown): JobSourceCatalog {
  return jobSourceCatalogSchema.parse(input);
}

export const jobSourceCatalog = parseJobSourceCatalog(sourceCatalog);
