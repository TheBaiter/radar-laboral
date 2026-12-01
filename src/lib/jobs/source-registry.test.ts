import { describe, expect, it } from "vitest";
import { jobSourceCatalog, parseJobSourceCatalog, publicSourceUrlSchema } from "./source-registry";

describe("Agent-owned public job source registry", () => {
  it("TC-243 exposes general URLs, search profiles, and explicit access statuses", () => {
    expect(jobSourceCatalog.schemaVersion).toBe(2);
    expect(jobSourceCatalog.sources).toHaveLength(19);
    expect(jobSourceCatalog.sources.every((source) => source.purpose.length >= 8 && source.tags.length > 0)).toBe(true);
    expect(jobSourceCatalog.searchRules.tagVocabulary).toContain("frontend");
    expect(jobSourceCatalog.searchRules.tagVocabulary).toContain("erp");
    expect(jobSourceCatalog.searchRules.tagVocabulary).toContain("fintech");
    expect(jobSourceCatalog.searchRules.tagVocabulary).toContain("source-directory");
    expect(jobSourceCatalog.sourceDirectory).toMatchObject({
      fileName: "directorio_empleo_ampliado.json",
      recordCount: 405,
      addedCandidateCount: 397,
      deduplicatedExistingCount: 8,
    });
    expect(jobSourceCatalog.candidateSources).toHaveLength(727);
    expect(jobSourceCatalog.candidateSources.every((source) => source.purpose.length >= 8 && source.tags.length > 0 && ["user-provided-image", "user-provided-directory"].includes(source.origin))).toBe(true);
    expect(jobSourceCatalog.candidateSources.filter((source) => source.origin === "user-provided-directory")).toHaveLength(397);
    expect(jobSourceCatalog.candidateSources.filter((source) => source.origin === "user-provided-directory").every((source) => source.country && source.sourceType && source.sourceDescription && source.verification)).toBe(true);
    expect(jobSourceCatalog.candidateSources.find((source) => source.id === "gitlab-image-lead")).toMatchObject({
      status: "candidate-manual-review",
      catalogUse: "manual-review-only",
      origin: "user-provided-image",
      eligibilityStatus: "unverified",
      tags: expect.arrayContaining(["software", "devops"]),
    });
    expect(jobSourceCatalog.candidateSources.find((source) => source.name === "AB InBev")).toMatchObject({
      origin: "user-provided-directory",
      country: "Argentina",
      sourceType: "empresa",
      profiles: ["directory-review"],
      status: "candidate-manual-review",
      catalogUse: "manual-review-only",
      tags: expect.arrayContaining(["source-directory", "company-careers", "argentina"]),
    });
    expect(jobSourceCatalog.searchRules.defaultSearchProfiles.map((profile) => profile.id)).toEqual([
      "remote-argentina-latam",
      "argentina-national",
      "local-cordoba",
      "remote-company-review",
      "directory-review",
    ]);
    expect(jobSourceCatalog.sources.find((source) => source.id === "portal-empleo")).toMatchObject({
      status: "candidate-manual-review",
      catalogUse: "manual-review-only",
    });
    expect(jobSourceCatalog.sources.find((source) => source.id === "laburocerca-tech")).toMatchObject({
      status: "lead-only",
      catalogUse: "lead-only",
    });
    expect(jobSourceCatalog.sources.filter((source) => source.tags.includes("oil-and-gas")).map((source) => source.id)).toEqual([
      "ypf-careers",
      "chevron-argentina-careers",
    ]);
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
    expect(() => parseJobSourceCatalog({
      ...jobSourceCatalog,
      candidateSources: [jobSourceCatalog.candidateSources[0], { ...jobSourceCatalog.candidateSources[1], id: jobSourceCatalog.candidateSources[0].id }],
    })).toThrow("candidatos no pueden repetir id");
    expect(() => parseJobSourceCatalog({
      ...jobSourceCatalog,
      candidateSources: [{ ...jobSourceCatalog.candidateSources[0], id: jobSourceCatalog.sources[0].id }],
    })).toThrow("ya existe en fuentes");
    expect(() => parseJobSourceCatalog({
      ...jobSourceCatalog,
      candidateSources: [jobSourceCatalog.candidateSources[0], { ...jobSourceCatalog.candidateSources[1], searchUrl: jobSourceCatalog.candidateSources[0].searchUrl.replace(/\/$/, "") }],
    })).toThrow("URLs candidatas no pueden repetirse");
    expect(() => parseJobSourceCatalog({
      ...jobSourceCatalog,
      candidateSources: [{ ...jobSourceCatalog.candidateSources[0], searchUrl: jobSourceCatalog.sources[0].searchUrl.replace(/\/$/, "") }],
    })).toThrow("URL candidata ya existe en fuentes");
    expect(() => parseJobSourceCatalog({
      ...jobSourceCatalog,
      candidateSources: [{ ...jobSourceCatalog.candidateSources[0], tags: ["not-in-vocabulary"] }],
    })).toThrow("vocabulario");
    expect(() => parseJobSourceCatalog({
      ...jobSourceCatalog,
      sources: [{ ...jobSourceCatalog.sources[0], tags: ["not-in-vocabulary"] }],
    })).toThrow("vocabulario");
    expect(() => parseJobSourceCatalog({
      ...jobSourceCatalog,
      candidateSources: [{ ...jobSourceCatalog.candidateSources[0], profiles: ["unknown-profile"] }],
    })).toThrow("perfil candidato no existe");
    const directoryCandidate = jobSourceCatalog.candidateSources.find((source) => source.origin === "user-provided-directory");
    expect(directoryCandidate).toBeDefined();
    expect(() => parseJobSourceCatalog({
      ...jobSourceCatalog,
      candidateSources: [{ ...directoryCandidate!, country: undefined }],
    })).toThrow("metadata de procedencia completa");
    expect(() => parseJobSourceCatalog({
      ...jobSourceCatalog,
      sources: [{ ...jobSourceCatalog.sources[0], profiles: ["unknown-profile"] }],
    })).toThrow("perfil de fuente no existe");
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

  it("TC-249 preserves directory evidence when a URL already exists", () => {
    const existing = jobSourceCatalog.sources.find((source) => source.id === "ypf-careers");
    expect(existing).toMatchObject({
      directoryEvidence: {
        country: "Argentina",
        sourceType: "empresa",
        verification: "referencia_web",
      },
    });
    expect(jobSourceCatalog.candidateSources.find((source) => source.name === "Fiverr")).toMatchObject({
      directoryEvidence: {
        country: "Internacional",
        sourceType: "remoto_freelance",
      },
    });
  });

  it("TC-250 keeps remote freelance directory leads free of false healthcare tags", () => {
    const remoteDirectoryLeads = jobSourceCatalog.candidateSources.filter((source) => source.origin === "user-provided-directory" && source.sourceType === "remoto_freelance");
    expect(remoteDirectoryLeads.length).toBeGreaterThan(0);
    expect(remoteDirectoryLeads.every((source) => !source.tags.includes("healthcare"))).toBe(true);
  });

  it("TC-251 records all directory rows as candidates or normalized duplicates", () => {
    expect(jobSourceCatalog.sourceDirectory.addedCandidateCount + jobSourceCatalog.sourceDirectory.deduplicatedExistingCount).toBe(jobSourceCatalog.sourceDirectory.recordCount);
    expect(jobSourceCatalog.sourceDirectory.deduplicatedNames).toHaveLength(8);
  });
});
