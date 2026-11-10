import { describe, expect, it } from "vitest";
import { assertAgentProcessed, assertReviewedJobs, createJobBatch, prepareJobBatch } from "./batch";

const baseJob = {
  externalId: "agent-001",
  source: "greenhouse",
  sourceLabel: "Greenhouse",
  title: "Frontend Engineer",
  company: "Example Co",
  location: "Remote",
  workMode: "Remoto" as const,
  salary: null,
  postedAt: "2026-11-09T00:00:00.000Z",
  discoveredAt: "2026-11-09T00:00:00.000Z",
  url: "https://example.com/jobs/agent-001",
  description: "Build product surfaces",
  tags: ["React"],
  matchScore: 80,
  isNew: true,
};

describe("contrato de lotes de postulaciones", () => {
  it("TC-024 creates a versioned agent input envelope", () => {
    expect(createJobBatch([baseJob], "agent-input", "2026-11-09T00:00:00.000Z")).toEqual({ version: 1, mode: "agent-input", generatedAt: "2026-11-09T00:00:00.000Z", jobs: [baseJob] });
    expect(() => assertAgentProcessed("agent-input")).toThrow("mode=agent-processed");
    expect(() => assertAgentProcessed("agent-processed")).not.toThrow();
  });

  it("TC-025 validates, defaults, and deduplicates an agent-processed envelope", () => {
    const duplicate = { ...baseJob, id: "kept-id", title: "Updated title" };
    const explicitId = { ...baseJob, id: "explicit-id", externalId: "agent-002", url: "https://example.com/jobs/agent-002" };
    const invalid = { ...baseJob, externalId: "invalid", url: "not-a-url" };
    const prepared = prepareJobBatch({ version: 1, mode: "agent-processed", generatedAt: "2026-11-09T00:00:00.000Z", jobs: [baseJob, duplicate, explicitId, invalid] });

    expect(prepared.mode).toBe("agent-processed");
    expect(prepared.received).toBe(4);
    expect(prepared.valid).toBe(3);
    expect(prepared.discarded).toBe(1);
    expect(prepared.duplicates).toBe(1);
    expect(prepared.jobs).toHaveLength(2);
    expect(prepared.jobs[0].id).toBe("greenhouse:agent-001");
    expect(prepared.jobs[1].id).toBe("explicit-id");
    expect(prepared.jobs[0].location).toBe("Remote");
  });

  it("TC-026 keeps compatibility with the legacy jobs-only envelope", () => {
    const legacy = prepareJobBatch({ jobs: [{ ...baseJob, location: undefined, workMode: undefined, salary: undefined, postedAt: undefined, discoveredAt: undefined, description: undefined, tags: undefined, matchScore: undefined, isNew: undefined }] });

    expect(legacy.mode).toBe("agent-processed");
    expect(legacy.jobs[0]).toMatchObject({ location: "No informado", workMode: "No informado", salary: null, description: "", tags: [], matchScore: 0, isNew: false });
  });

  it("TC-082 rejects invalid versioned envelopes instead of silently trusting them", () => {
    const invalidEnvelopes = [
      { version: 2, mode: "agent-input", generatedAt: "2026-11-09T00:00:00.000Z", jobs: [baseJob] },
      { version: 1, mode: "unreviewed", generatedAt: "2026-11-09T00:00:00.000Z", jobs: [baseJob] },
      { mode: "agent-input", jobs: [baseJob] },
      { version: 1, jobs: [baseJob] },
      { generatedAt: "not a date", jobs: [baseJob] },
    ];
    for (const batch of invalidEnvelopes) {
      expect(() => prepareJobBatch(batch)).toThrow("Lote versionado invalido");
    }
  });

  it("TC-087 preserves explicit agent evidence without treating a raw job as evaluated", () => {
    const assessment = {
      status: "needs_review" as const,
      score: null,
      reasons: ["Coinciden las tecnologias principales"],
      concerns: ["No esta confirmada la elegibilidad geografica"],
      unknowns: ["Salario no publicado"],
      assessedAt: "2026-11-10T00:00:00.000Z",
      profileVersion: "local-review-v1",
    };
    const reviewed = prepareJobBatch({
      version: 1, mode: "agent-processed", generatedAt: "2026-11-10T00:00:00.000Z",
      jobs: [{ ...baseJob, evaluation: assessment }],
    });
    expect(reviewed.jobs[0].evaluation).toEqual(assessment);
    expect(reviewed.jobs[0].isFixture).toBe(false);

    const pending = prepareJobBatch({
      version: 1, mode: "agent-input", generatedAt: "2026-11-10T00:00:00.000Z",
      jobs: [{ ...baseJob, evaluation: undefined }],
    });
    expect(pending.jobs[0].evaluation).toBeNull();
    expect(pending.jobs[0].isFixture).toBe(true);
    expect(() => prepareJobBatch({
      version: 1, mode: "agent-processed", generatedAt: "2026-11-10T00:00:00.000Z",
      jobs: [{ ...baseJob, evaluation: { ...assessment, reasons: [] } }],
    })).toThrow("no contiene postulaciones validas");
  });

  it("TC-088 requires an explicit evaluation before agent ingestion", () => {
    expect(() => assertReviewedJobs([{ evaluation: null }])).toThrow("sin evaluación contextual");
    expect(() => assertReviewedJobs([{ evaluation: {
      status: "recommended",
      score: 82,
      reasons: ["La experiencia coincide con el puesto"],
      concerns: [],
      unknowns: [],
      assessedAt: "2026-11-10T00:00:00.000Z",
      profileVersion: "local-v1",
    } }])).not.toThrow();
  });

  it("TC-027 rejects malformed envelopes and batches without valid jobs", () => {
    expect(() => prepareJobBatch({})).toThrow("Lote invalido: se esperaba");
    expect(() => prepareJobBatch({ version: 1, mode: "agent-processed", generatedAt: "2026-11-09T00:00:00.000Z", jobs: [{ ...baseJob, url: "bad" }] })).toThrow("no contiene postulaciones validas");
    expect(() => prepareJobBatch({ version: 1, mode: "agent-input", generatedAt: "2026-11-09T00:00:00.000Z", jobs: [] })).toThrow("no contiene postulaciones validas");
  });
});
