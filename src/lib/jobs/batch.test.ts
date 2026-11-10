import { describe, expect, it } from "vitest";
import { createJobBatch, prepareJobBatch } from "./batch";

const baseJob = {
  externalId: "catalog-001",
  source: "greenhouse",
  sourceLabel: "Greenhouse",
  title: "Frontend Engineer",
  company: "Example Co",
  location: "Remote",
  workMode: "Remoto" as const,
  salary: null,
  postedAt: "2026-11-09T00:00:00.000Z",
  discoveredAt: "2026-11-09T00:00:00.000Z",
  url: "https://example.com/jobs/catalog-001",
  description: "Build product surfaces",
  tags: ["React"],
  isNew: true,
};

describe("contrato de lotes del catálogo", () => {
  it("TC-024 creates collected and demo envelopes without personal annotations", () => {
    expect(createJobBatch([baseJob], "collected", "2026-11-09T00:00:00.000Z")).toEqual({ version: 1, mode: "collected", generatedAt: "2026-11-09T00:00:00.000Z", jobs: [baseJob] });
    expect(createJobBatch([baseJob], "demo", "2026-11-09T00:00:00.000Z").mode).toBe("demo");
  });

  it("TC-025 validates, defaults, and deduplicates a collected envelope", () => {
    const duplicate = { ...baseJob, id: "kept-id", title: "Updated title" };
    const explicitId = { ...baseJob, id: "explicit-id", externalId: "catalog-002", url: "https://example.com/jobs/catalog-002" };
    const invalid = { ...baseJob, externalId: "invalid", url: "not-a-url" };
    const prepared = prepareJobBatch({ version: 1, mode: "collected", generatedAt: "2026-11-09T00:00:00.000Z", jobs: [baseJob, duplicate, explicitId, invalid] });

    expect(prepared.mode).toBe("collected");
    expect(prepared.received).toBe(4);
    expect(prepared.valid).toBe(3);
    expect(prepared.discarded).toBe(1);
    expect(prepared.duplicates).toBe(1);
    expect(prepared.jobs).toHaveLength(2);
    expect(prepared.jobs[0].id).toBe("greenhouse:catalog-001");
    expect(prepared.jobs[1].id).toBe("explicit-id");
  });

  it("TC-026 keeps compatibility with jobs-only and legacy agent envelopes without activating them", () => {
    const legacy = prepareJobBatch({ jobs: [{ ...baseJob, location: undefined, workMode: undefined, salary: undefined, postedAt: undefined, discoveredAt: undefined, description: undefined, tags: undefined, isNew: undefined, matchScore: 80, evaluation: { score: 99 } }] });
    expect(legacy.mode).toBe("collected");
    expect(legacy.jobs[0]).toMatchObject({ location: "No informado", workMode: "No informado", salary: null, description: "", tags: [], isNew: false });
    expect("matchScore" in legacy.jobs[0]).toBe(false);
    expect("evaluation" in legacy.jobs[0]).toBe(false);

    const legacyAgent = prepareJobBatch({ version: 1, mode: "agent-processed", generatedAt: "2026-11-09T00:00:00.000Z", jobs: [baseJob] });
    expect(legacyAgent.mode).toBe("agent-processed");
    expect(legacyAgent.jobs[0].isFixture).toBe(false);
    const legacyInput = prepareJobBatch({ version: 1, mode: "agent-input", generatedAt: "2026-11-09T00:00:00.000Z", jobs: [baseJob] });
    expect(legacyInput.jobs[0].isFixture).toBe(false);
  });

  it("TC-082 rejects invalid versioned envelopes instead of silently trusting them", () => {
    const invalidEnvelopes = [
      { version: 2, mode: "collected", generatedAt: "2026-11-09T00:00:00.000Z", jobs: [baseJob] },
      { version: 1, mode: "unreviewed", generatedAt: "2026-11-09T00:00:00.000Z", jobs: [baseJob] },
      { mode: "collected", jobs: [baseJob] },
      { version: 1, jobs: [baseJob] },
      { generatedAt: "not a date", jobs: [baseJob] },
    ];
    for (const batch of invalidEnvelopes) expect(() => prepareJobBatch(batch)).toThrow("Lote versionado invalido");
  });

  it("TC-027 rejects malformed envelopes and batches without valid jobs", () => {
    expect(() => prepareJobBatch({})).toThrow("Lote invalido: se esperaba");
    expect(() => prepareJobBatch({ version: 1, mode: "collected", generatedAt: "2026-11-09T00:00:00.000Z", jobs: [{ ...baseJob, url: "bad" }] })).toThrow("no contiene ofertas validas");
    expect(() => prepareJobBatch({ version: 1, mode: "collected", generatedAt: "2026-11-09T00:00:00.000Z", jobs: [] })).toThrow("no contiene ofertas validas");
  });
});
