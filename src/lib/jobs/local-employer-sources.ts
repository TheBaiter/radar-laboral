import { z } from "zod";
import localEmployerCatalog from "../../../Agent/data/local-employer-catalog.json";
import { canonicalizeUrl } from "./normalize";

export const localEmployerIdSchema = z.string().regex(/^[a-z0-9][a-z0-9-]{1,79}$/, "Identificador de empleador local invalido");

const localIsoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha ISO invalida").refine((value) => {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}, "Fecha calendario invalida");

function isSafeOfficialUrl(value: string): boolean {
  const url = new URL(value);
  return url.protocol === "https:" && !url.username && !url.password && !url.port;
}

const localityAliases: Record<string, string> = {
  caba: "buenos aires",
  "capital federal": "buenos aires",
};

function localityKeys(value: string): string[] {
  const parts = value.split(",").slice(0, 2).map((part) => part.trim().toLocaleLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "")).filter(Boolean);
  return [...new Set([...parts, ...parts.flatMap((part) => localityAliases[part] ?? [])])];
}

const localEmployerCategorySchema = z.enum([
  "mutual",
  "municipal",
  "local-service",
  "healthcare",
  "technology",
  "manufacturing",
  "retail",
  "finance",
  "logistics",
  "energy",
  "professional-services",
  "food-and-beverage",
  "automotive",
  "security",
  "telecommunications",
  "wholesale",
]);

export const localEmployerSourceSchema = z.object({
  id: localEmployerIdSchema,
  name: z.string().trim().min(2).max(160),
  category: localEmployerCategorySchema,
  locality: z.string().trim().min(2).max(120),
  officialUrl: z.string().url(),
  scanUrls: z.array(z.string().url()).min(1).max(8),
  verificationUrl: z.string().url(),
}).strict().superRefine((value, context) => {
  const official = new URL(value.officialUrl);
  const verification = new URL(value.verificationUrl);
  if (!isSafeOfficialUrl(value.officialUrl) || !isSafeOfficialUrl(value.verificationUrl) || official.hostname !== verification.hostname) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["verificationUrl"], message: "La evidencia debe pertenecer al mismo dominio HTTPS oficial" });
  }
  value.scanUrls.forEach((scanUrl, index) => {
    const scan = new URL(scanUrl);
    if (!isSafeOfficialUrl(scanUrl) || scan.hostname !== official.hostname) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["scanUrls", index], message: "Cada pagina de escaneo debe pertenecer al dominio HTTPS oficial" });
    }
  });
});

export type LocalEmployerSource = z.infer<typeof localEmployerSourceSchema>;

export const localEmployerMemoryEntrySchema = z.object({
  id: localEmployerIdSchema,
  name: z.string().trim().min(2).max(160),
  activity: z.string().trim().min(2).max(200),
  localities: z.array(z.string().trim().min(2).max(120)).min(1).max(8),
  officialUrl: z.string().url(),
  employmentUrls: z.array(z.string().url()).min(1).max(8),
  employmentChannel: z.string().trim().min(2).max(100),
  employmentSignal: z.string().trim().min(2).max(160),
  discoveryStatus: z.enum(["verified-official-domain", "verified-company-site", "official-domain-discovered-not-fetched"]),
  lastVerifiedAt: localIsoDateSchema.nullable(),
  lastCheckedAt: localIsoDateSchema,
  verificationMethod: z.string().trim().min(2).max(160),
  lastObservedRole: z.string().trim().min(2).max(160).optional(),
  lastOfferObservedAt: localIsoDateSchema.optional(),
  offerFreshness: z.enum(["unknown-after-observation", "not-observed"]).optional(),
  notes: z.string().trim().min(2).max(500),
  runtime: z.object({
    scanEnabled: z.boolean(),
    category: localEmployerCategorySchema,
    scanUrls: z.array(z.string().url()).max(8),
    verificationUrl: z.string().url(),
  }).strict(),
}).strict().superRefine((value, context) => {
  const official = new URL(value.officialUrl);
  if (!isSafeOfficialUrl(value.officialUrl)) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["officialUrl"], message: "El sitio oficial debe usar HTTPS" });
  }
  value.employmentUrls.forEach((employmentUrl, index) => {
    const employment = new URL(employmentUrl);
    if (!isSafeOfficialUrl(employmentUrl) || employment.hostname !== official.hostname) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["employmentUrls", index], message: "Cada canal laboral debe pertenecer al dominio HTTPS oficial" });
    }
  });
  const verification = new URL(value.runtime.verificationUrl);
  if (!isSafeOfficialUrl(value.runtime.verificationUrl) || verification.hostname !== official.hostname) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["runtime", "verificationUrl"], message: "La verificacion debe pertenecer al dominio HTTPS oficial" });
  }
  if (value.runtime.scanEnabled && value.runtime.scanUrls.length === 0) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["runtime", "scanUrls"], message: "Una fuente habilitada debe tener al menos una pagina de escaneo" });
  }
  if (!value.runtime.scanEnabled && value.runtime.scanUrls.length > 0) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["runtime", "scanUrls"], message: "Una fuente deshabilitada no puede tener paginas de escaneo" });
  }
  value.runtime.scanUrls.forEach((scanUrl, index) => {
    const scan = new URL(scanUrl);
    if (!isSafeOfficialUrl(scanUrl) || scan.hostname !== official.hostname) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["runtime", "scanUrls", index], message: "Cada pagina de escaneo debe pertenecer al dominio HTTPS oficial" });
    }
  });
});

export const localEmployerCatalogSchema = z.object({
  schemaVersion: z.literal(1),
  kind: z.literal("local-employer-website-catalog"),
  owner: z.literal("Radar Laboral"),
  purpose: z.string().trim().min(2).max(240),
  updatedAt: localIsoDateSchema,
  technicalRoleFamilies: z.array(z.string().trim().min(2).max(80)).min(1).max(30),
  scope: z.object({
    primaryLocality: z.string().trim().min(2).max(120),
    explicitNearbyAreas: z.array(z.string().trim().min(2).max(120)).max(20),
    priorityRegions: z.array(z.string().trim().min(2).max(120)).min(1).max(10),
    addressPolicy: z.string().trim().min(2).max(300),
  }).strict(),
  // Legacy local run metadata may be read for compatibility; shared registry must omit it.
  lastSearch: z.object({
    checkedAt: z.string().datetime({ offset: true }),
    areas: z.array(z.string().trim().min(2).max(120)).min(1).max(20),
    officialSitesReviewed: z.number().int().nonnegative(),
    newOfficialSitesAdded: z.number().int().nonnegative(),
    automaticJobPostingsFound: z.number().int().nonnegative(),
    newManualReviewOffersTracked: z.number().int().nonnegative(),
    manualReviewOffersPresentInCatalog: z.number().int().nonnegative(),
    technicalRoleFamiliesUsed: z.array(z.string().trim().min(2).max(80)).min(1).max(30),
    collectorResult: z.object({
      connectors: z.number().int().nonnegative(),
      received: z.number().int().nonnegative(),
      valid: z.number().int().nonnegative(),
      unique: z.number().int().nonnegative(),
      failed: z.number().int().nonnegative(),
      persisted: z.number().int().nonnegative(),
    }).strict(),
    notes: z.string().trim().min(2).max(500),
  }).strict().optional(),
  operatingPolicy: z.object({
    beforeEveryLocalSearch: z.array(z.string().trim().min(2)).min(1),
    afterEveryLocalSearch: z.array(z.string().trim().min(2)).min(1),
    sourceRules: z.array(z.string().trim().min(2)).min(1),
  }).strict(),
  employers: z.array(localEmployerMemoryEntrySchema).min(1),
}).strict().superRefine((value, context) => {
  const ids = new Set<string>();
  const urls = new Set<string>();
  value.employers.forEach((employer, index) => {
    if (ids.has(employer.id)) context.addIssue({ code: z.ZodIssueCode.custom, path: ["employers", index, "id"], message: "El identificador de memoria esta duplicado" });
    ids.add(employer.id);
    const canonicalUrl = canonicalizeUrl(employer.officialUrl);
    if (urls.has(canonicalUrl)) context.addIssue({ code: z.ZodIssueCode.custom, path: ["employers", index, "officialUrl"], message: "La URL oficial de memoria esta duplicada" });
    urls.add(canonicalUrl);
    const allowedLocalities = new Set([value.scope.primaryLocality, ...value.scope.explicitNearbyAreas].flatMap(localityKeys));
    const priorityRegions = new Set(value.scope.priorityRegions.flatMap(localityKeys));
    employer.localities.forEach((locality, localityIndex) => {
      const matchesScope = localityKeys(locality).some((key) => allowedLocalities.has(key) || priorityRegions.has(key));
      if (!matchesScope) {
        context.addIssue({ code: z.ZodIssueCode.custom, path: ["employers", index, "localities", localityIndex], message: "La localidad debe pertenecer al alcance local explicito" });
      }
    });
  });
  const allowedLocalities = new Set([value.scope.primaryLocality, ...value.scope.explicitNearbyAreas].flatMap(localityKeys));
  const priorityRegions = new Set(value.scope.priorityRegions.flatMap(localityKeys));
  value.lastSearch?.areas.forEach((area, areaIndex) => {
    const matchesScope = localityKeys(area).some((key) => allowedLocalities.has(key) || priorityRegions.has(key));
    if (!matchesScope) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["lastSearch", "areas", areaIndex], message: "El area de busqueda debe pertenecer al alcance local explicito" });
    }
  });
  value.lastSearch?.technicalRoleFamiliesUsed.forEach((family, familyIndex) => {
    if (!value.technicalRoleFamilies.includes(family)) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["lastSearch", "technicalRoleFamiliesUsed", familyIndex], message: "La familia tecnica usada debe estar registrada en la memoria" });
    }
  });
});

export type LocalEmployerMemoryEntry = z.infer<typeof localEmployerMemoryEntrySchema>;
export const localEmployerWebsiteCatalog = localEmployerCatalogSchema.parse(localEmployerCatalog);

/** Curated official pages derived from the persistent local-employer memory. */
export const localEmployerSources: readonly LocalEmployerSource[] = localEmployerWebsiteCatalog.employers
  .filter((employer) => employer.runtime.scanEnabled)
  .map((employer) => localEmployerSourceSchema.parse({
    id: employer.id,
    name: employer.name,
    category: employer.runtime.category,
    locality: employer.localities[0],
    officialUrl: employer.officialUrl,
    scanUrls: employer.runtime.scanUrls,
    verificationUrl: employer.runtime.verificationUrl,
  }));

/** Resolves an explicit allowlist; an empty list means all currently curated sources. */
export function resolveLocalEmployerSources(ids?: readonly string[]): LocalEmployerSource[] {
  if (ids === undefined || ids.length === 0) return [...localEmployerSources];
  const requested = new Set(ids);
  const resolved = localEmployerSources.filter((source) => requested.has(source.id));
  const unknown = ids.filter((id) => !resolved.some((source) => source.id === id));
  if (unknown.length > 0) throw new Error(`Empleador local no verificado: ${unknown.join(", ")}`);
  return resolved;
}
