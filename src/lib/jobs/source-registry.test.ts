import { describe, expect, it } from "vitest";
import { jobSourceCatalog, parseJobSourceCatalog, publicSourceUrlSchema } from "./source-registry";

describe("Agent-owned public job source registry", () => {
  it("TC-243 exposes general URLs, search profiles, and explicit access statuses", () => {
    expect(jobSourceCatalog.sources).toHaveLength(17);
    expect(jobSourceCatalog.searchRules.defaultSearchProfiles.map((profile) => profile.id)).toEqual([
      "remote-argentina-latam",
      "argentina-national",
      "local-cordoba",
    ]);
    expect(jobSourceCatalog.sources.find((source) => source.id === "portal-empleo")).toMatchObject({
      status: "candidate-manual-review",
      catalogUse: "manual-review-only",
    });
    expect(jobSourceCatalog.sources.find((source) => source.id === "laburocerca-tech")).toMatchObject({
      status: "lead-only",
      catalogUse: "lead-only",
    });
    expect(jobSourceCatalog.sources.filter((source) => source.status === "verified-company-ats").map((source) => source.id)).toEqual([
      "vercel-careers",
      "notion-careers",
      "ramp-careers",
    ]);
  });

  it("TC-244 rejects private, credentialed, tokenized, and duplicate source URLs", () => {
    expect(publicSourceUrlSchema.safeParse("http://example.com/jobs").success).toBe(false);
    expect(publicSourceUrlSchema.safeParse("https://user:pass@example.com/jobs").success).toBe(false);
    expect(publicSourceUrlSchema.safeParse("https://localhost/jobs").success).toBe(false);
    expect(publicSourceUrlSchema.safeParse("https://example.com/jobs?access_token=secret").success).toBe(false);

    expect(() => parseJobSourceCatalog({
      ...jobSourceCatalog,
      sources: [jobSourceCatalog.sources[0], { ...jobSourceCatalog.sources[1], id: jobSourceCatalog.sources[0].id }],
    })).toThrow("no pueden repetir id");
    expect(() => parseJobSourceCatalog({
      ...jobSourceCatalog,
      sources: [jobSourceCatalog.sources[0], { ...jobSourceCatalog.sources[1], searchUrl: jobSourceCatalog.sources[0].searchUrl }],
    })).toThrow("no pueden repetirse");
  });

  it("TC-245 keeps verified sources backed by bounded verification evidence", () => {
    const verified = jobSourceCatalog.sources.filter((source) => source.status === "verified-company-ats");
    expect(verified.every((source) => source.verification?.observedStatus === 200)).toBe(true);
    expect(jobSourceCatalog.sources.find((source) => source.id === "datadog-careers")).toMatchObject({
      status: "verified-but-bounded",
      catalogUse: "manual-review-only",
    });
    expect(() => parseJobSourceCatalog({
      ...jobSourceCatalog,
      sources: jobSourceCatalog.sources.map((source) => source.id === "vercel-careers" ? { ...source, verification: undefined } : source),
    })).toThrow("requiere evidencia");
  });
});
