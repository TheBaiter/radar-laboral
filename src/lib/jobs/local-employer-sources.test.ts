import { describe, expect, it } from "vitest";
import { localEmployerCatalogSchema, localEmployerMemoryEntrySchema, localEmployerWebsiteCatalog } from "./local-employer-sources";

describe("offline employer source knowledge", () => {
  it("preserves public source records and excludes private run metadata", () => {
    expect(localEmployerWebsiteCatalog.employers.length).toBeGreaterThan(0);
    expect(localEmployerWebsiteCatalog.lastSearch).toBeUndefined();
    expect(localEmployerCatalogSchema.safeParse(localEmployerWebsiteCatalog).success).toBe(true);
  });

  it("TC-239 rejects invalid memory URLs, scan policy and duplicate identities", () => {
    const source = localEmployerWebsiteCatalog.employers[0];
    expect(localEmployerMemoryEntrySchema.safeParse({ ...source, officialUrl: "http://mutual22deseptiembre.net/" }).success).toBe(false);
    expect(localEmployerMemoryEntrySchema.safeParse({ ...source, employmentUrls: ["https://other.example/empleos"] }).success).toBe(false);
    expect(localEmployerMemoryEntrySchema.safeParse({ ...source, runtime: { ...source.runtime, verificationUrl: "https://other.example/" } }).success).toBe(false);
    expect(localEmployerMemoryEntrySchema.safeParse({ ...source, runtime: { ...source.runtime, scanEnabled: true, scanUrls: [] } }).success).toBe(false);
    expect(localEmployerMemoryEntrySchema.safeParse({ ...source, runtime: { ...source.runtime, scanEnabled: false, scanUrls: [source.officialUrl] } }).success).toBe(false);
    expect(localEmployerMemoryEntrySchema.safeParse({ ...source, runtime: { ...source.runtime, scanUrls: ["https://other.example/jobs"] } }).success).toBe(false);
    expect(localEmployerMemoryEntrySchema.safeParse({ ...source, lastCheckedAt: "2026-02-30" }).success).toBe(false);
    expect(localEmployerMemoryEntrySchema.safeParse({ ...source, officialUrl: "https://user:pass@mutual22deseptiembre.net/" }).success).toBe(false);
    expect(localEmployerMemoryEntrySchema.safeParse({ ...source, officialUrl: "https://:pass@mutual22deseptiembre.net/" }).success).toBe(false);
    expect(localEmployerMemoryEntrySchema.safeParse({ ...source, officialUrl: "https://mutual22deseptiembre.net:8443/" }).success).toBe(false);
    expect(localEmployerCatalogSchema.safeParse({
      ...localEmployerWebsiteCatalog,
      employers: [source, source],
    }).success).toBe(false);
    expect(localEmployerCatalogSchema.safeParse({
      ...localEmployerWebsiteCatalog,
      employers: [source, { ...source, id: "duplicate-url" }],
    }).success).toBe(false);
    expect(localEmployerCatalogSchema.safeParse({
      ...localEmployerWebsiteCatalog,
      employers: [source, { ...source, id: "canonical-url", officialUrl: "https://MUTUAL22DESEPTIEMBRE.NET/" }],
    }).success).toBe(false);
    expect(localEmployerCatalogSchema.safeParse({
      ...localEmployerWebsiteCatalog,
      updatedAt: "2026-99-99",
    }).success).toBe(false);
    expect(localEmployerCatalogSchema.safeParse({
      ...localEmployerWebsiteCatalog,
      employers: [source, { ...localEmployerWebsiteCatalog.employers[1], localities: ["Mendoza, Mendoza, Argentina"] }],
    }).success).toBe(false);
    // Synthetic legacy audit fixture: never use a real person's run summary.
    const legacyAudit = {
      checkedAt: "2026-01-01T00:00:00Z",
      areas: [localEmployerWebsiteCatalog.scope.primaryLocality],
      officialSitesReviewed: 0, newOfficialSitesAdded: 0, automaticJobPostingsFound: 0,
      newManualReviewOffersTracked: 0, manualReviewOffersPresentInCatalog: 0,
      technicalRoleFamiliesUsed: [localEmployerWebsiteCatalog.technicalRoleFamilies[0]],
      collectorResult: { connectors: 0, received: 0, valid: 0, unique: 0, failed: 0, persisted: 0 },
      notes: "Synthetic compatibility fixture",
    };
    expect(localEmployerCatalogSchema.safeParse({ ...localEmployerWebsiteCatalog, lastSearch: legacyAudit }).success).toBe(true);
    expect(localEmployerCatalogSchema.safeParse({
      ...localEmployerWebsiteCatalog,
      lastSearch: { ...legacyAudit, areas: ["Mendoza, Mendoza, Argentina"] },
    }).success).toBe(false);
    expect(localEmployerCatalogSchema.safeParse({
      ...localEmployerWebsiteCatalog,
      employers: [source, { ...source, id: "priority-region-test", officialUrl: "https://priority-region.test/", employmentUrls: ["https://priority-region.test/trabaja"], localities: ["CABA, Argentina"], runtime: { ...source.runtime, scanEnabled: false, scanUrls: [], verificationUrl: "https://priority-region.test/" } }],
    }).success).toBe(true);
    expect(localEmployerCatalogSchema.safeParse({
      ...localEmployerWebsiteCatalog,
      lastSearch: { ...legacyAudit, technicalRoleFamiliesUsed: ["Cobol"] },
    }).success).toBe(false);
  });
});
