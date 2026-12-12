import { afterEach, describe, expect, it, vi } from "vitest";
import { createLocalEmployerConnectors } from "./local-employers";
import {
  localEmployerCatalogSchema,
  localEmployerMemoryEntrySchema,
  localEmployerSources,
  localEmployerSourceSchema,
  localEmployerWebsiteCatalog,
} from "../jobs/local-employer-sources";

afterEach(() => vi.unstubAllGlobals());

describe("conector de empleadores locales", () => {
  it("TC-227 extracts official JobPosting records and applies local technical filters", async () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "JobPosting",
      title: "Backend presencial",
      description: "Mantenimiento de APIs y sistemas.",
      hiringOrganization: { name: "Mutual 22 de Septiembre" },
      jobLocation: { address: { addressLocality: "Cruz del Eje", addressRegion: "Cordoba" } },
      url: "https://mutual22deseptiembre.net/empleos/backend",
      skills: ["API", "SQL"],
    })}</script>`;
    const fetcher = vi.fn(async () => new Response(html, { headers: { "content-type": "text/html" } }));
    vi.stubGlobal("fetch", fetcher);
    const connector = createLocalEmployerConnectors(["mutual-22-de-septiembre"])[0];

    const jobs = await connector.fetchJobs({ query: "Backend", locations: ["Cruz del Eje"], limit: 5 });

    expect(jobs).toMatchObject([{
      source: "local-web",
      sourceLabel: "Mutual 22 de Septiembre (sitio oficial)",
      externalId: expect.stringMatching(/^mutual-22-de-septiembre:[a-f0-9]{64}$/),
      company: "Mutual 22 de Septiembre",
      location: "Cruz del Eje, Cordoba",
    }]);
    expect(fetcher).toHaveBeenCalledWith(expect.objectContaining({ protocol: "https:" }), expect.objectContaining({ redirect: "manual" }));
    await expect(connector.fetchJobs({ query: "Backend", keywords: ["API"], workModes: ["No informado"] })).resolves.toHaveLength(1);
    await expect(connector.fetchJobs({ query: "No coincide", keywords: ["API"], locations: ["Cruz del Eje"], workModes: ["No informado"] })).resolves.toEqual([]);
  });

  it("TC-237 keeps structured postings on the verified official host", async () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "JobPosting", title: "Redirigido", description: "No debe entrar", hiringOrganization: { name: "Mutual" },
      jobLocation: { address: { addressLocality: "Cruz del Eje" } }, url: "https://jobs.example.invalid/redirigido",
    })}</script>`;
    vi.stubGlobal("fetch", vi.fn(async () => new Response(html, { headers: { "content-type": "text/html" } })));
    const connector = createLocalEmployerConnectors(["mutual-22-de-septiembre"])[0];
    await expect(connector.fetchJobs({})).resolves.toEqual([]);
  });

  it("TC-228 reports a verified official page with no JobPosting as an empty result", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<html><body>Sin vacantes publicadas</body></html>", { headers: { "content-type": "text/html" } })));
    const connector = createLocalEmployerConnectors(["municipalidad-cruz-del-eje"])[0];
    await expect(connector.fetchJobs({ locations: ["Cruz del Eje"] })).resolves.toEqual([]);
  });

  it("TC-229 isolates the curated allowlist and rejects unknown local employers", () => {
    expect(createLocalEmployerConnectors([])).toHaveLength(5);
    expect(() => createLocalEmployerConnectors(["unknown-local-employer"])).toThrow("no verificado");
  });

  it("TC-238 derives the executable allowlist from the persistent memory catalog", () => {
    expect(localEmployerWebsiteCatalog.employers).toHaveLength(48);
    expect(localEmployerWebsiteCatalog.lastSearch).toBeUndefined();
    expect(localEmployerWebsiteCatalog.scope.priorityRegions).toEqual(["Cordoba", "Buenos Aires"]);
    expect(localEmployerSources).toHaveLength(5);
    const expandedMemoryEntries = localEmployerWebsiteCatalog.employers.filter((employer) => employer.lastCheckedAt === "2026-11-30");
    expect(expandedMemoryEntries).toHaveLength(39);
    expect(expandedMemoryEntries.every((employer) => !employer.runtime.scanEnabled && employer.runtime.scanUrls.length === 0)).toBe(true);
    expect(localEmployerWebsiteCatalog.employers.find((employer) => employer.id === "sanatorio-de-la-canada")?.runtime.scanEnabled).toBe(false);
    expect(localEmployerWebsiteCatalog.employers.find((employer) => employer.id === "arcor")?.runtime.scanEnabled).toBe(false);
    expect(localEmployerWebsiteCatalog.employers.find((employer) => employer.id === "fudo")?.runtime.scanEnabled).toBe(false);
    expect(localEmployerWebsiteCatalog.employers.find((employer) => employer.id === "naranja-x")?.runtime.scanEnabled).toBe(false);
    expect(localEmployerSources.map((source) => source.id)).toEqual([
      "mutual-22-de-septiembre",
      "municipalidad-cruz-del-eje",
      "ugo-delivery-cruz-del-eje",
      "fincas-de-cruz-del-eje",
      "roberto-alvarez-y-hijos",
    ]);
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

  it("TC-235 rejects evidence and scan pages outside the official HTTPS host", () => {
    const source = localEmployerSources[0];
    expect(localEmployerSourceSchema.safeParse({ ...source, verificationUrl: "https://other.example/" }).success).toBe(false);
    expect(localEmployerSourceSchema.safeParse({ ...source, scanUrls: ["https://other.example/jobs"] }).success).toBe(false);
  });

  it("TC-236 isolates HTTP, MIME and size failures from the local page reader", async () => {
    const connector = createLocalEmployerConnectors(["mutual-22-de-septiembre"])[0];
    vi.stubGlobal("fetch", vi.fn(async () => new Response("down", { status: 503, headers: { "content-type": "text/html" } })));
    await expect(connector.fetchJobs()).rejects.toThrow("HTTP 503");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { headers: { "content-type": "application/json" } })));
    await expect(connector.fetchJobs()).rejects.toThrow("no devolvió HTML");
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null)));
    await expect(connector.fetchJobs()).rejects.toThrow("no devolvió HTML");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<html>ok</html>", { headers: { "content-type": "text/html", "content-length": "1000001" } })));
    await expect(connector.fetchJobs()).rejects.toThrow("demasiado grande");
  });
});
