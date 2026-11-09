import { describe, expect, it } from "vitest";
import { asWorkMode, createNormalizedJob } from "./contracts";

describe("contrato común de conectores", () => {
  it("normaliza modalidad con un valor seguro", () => {
    expect(asWorkMode("Hybrid / Remote")).toBe("Híbrido");
    expect(asWorkMode("Argentina")).toBe("Remoto");
  });

  it("limpia descripción y completa metadatos de descubrimiento", () => {
    const job = createNormalizedJob({ externalId: "1", source: "test", title: "Role", company: "Company", location: "Remote", salary: null, postedAt: "2026-11-09T00:00:00.000Z", url: "https://example.com/job/1", tags: [], description: "<p>Text</p>" });
    expect(job.description).toBe("Text");
    expect(job.discoveredAt).toBeTruthy();
    expect(job.sourceLabel).toBe("test");
  });
});
