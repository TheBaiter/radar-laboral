import { describe, expect, it, vi } from "vitest";
import { createNormalizedJob, type JobConnector } from "../connectors/contracts";
import { collectJobs } from "./collection";

function makeJob(externalId: string) {
  return createNormalizedJob({
    externalId,
    source: "test",
    title: "Frontend Engineer",
    company: "Example Co",
    location: "Remote",
    salary: null,
    postedAt: "2026-11-09T00:00:00.000Z",
    url: `https://example.com/jobs/${externalId}`,
    tags: ["React"],
    description: "Build product surfaces",
  });
}

describe("recoleccion compartida", () => {
  it("TC-022 continues after provider failures and removes invalid and duplicate jobs", async () => {
    const first = makeJob("one");
    const duplicate = { ...first, title: "Updated title" };
    const invalid = { ...first, externalId: "invalid", url: "not-a-url" } as typeof first;
    const successful: JobConnector = { id: "ok", transport: "api", provider: "native", label: "OK", endpoint: "https://example.com", capabilities: [], fetchJobs: vi.fn().mockResolvedValue([first, duplicate, invalid]) };
    const failed: JobConnector = { id: "down", transport: "api", provider: "native", label: "Down", endpoint: "https://down.example.com", capabilities: [], fetchJobs: vi.fn().mockRejectedValue(new Error("provider down")) };

    const result = await collectJobs([successful, failed], { limit: 3 });

    expect(successful.fetchJobs).toHaveBeenCalledWith({ limit: 3 });
    expect(result.received).toBe(3);
    expect(result.valid).toBe(2);
    expect(result.invalid).toBe(1);
    expect(result.duplicates).toBe(1);
    expect(result.jobs).toHaveLength(1);
    expect(result.jobs[0].id).toBe("test:one");
    expect(result.failures).toEqual([{ connectorId: "down", reason: expect.any(Error) }]);
    expect(result.connectorStats).toEqual([
      { connectorId: "ok", received: 3, valid: 2, invalid: 1 },
      { connectorId: "down", received: 0, valid: 0, invalid: 0 },
    ]);
  });

  it("TC-023 supports an empty connector list and the default context", async () => {
    const connector: JobConnector = { id: "empty", transport: "api", provider: "native", label: "Empty", endpoint: "https://example.com", capabilities: [], fetchJobs: vi.fn().mockResolvedValue([]) };

    await expect(collectJobs([connector])).resolves.toMatchObject({ jobs: [], received: 0, valid: 0, invalid: 0, duplicates: 0, failures: [] });
    expect(connector.fetchJobs).toHaveBeenCalledWith({});
    await expect(collectJobs([])).resolves.toMatchObject({ jobs: [], received: 0, valid: 0, invalid: 0, duplicates: 0, failures: [] });
  });

  it("TC-072 gives providers a bounded signal when a collection deadline is configured", async () => {
    const connector: JobConnector = { id: "bounded", transport: "api", provider: "native", label: "Bounded", endpoint: "https://example.com", capabilities: [], fetchJobs: vi.fn().mockResolvedValue([]) };

    await collectJobs([connector], { limit: 1, timeoutMs: 1000 });

    expect(connector.fetchJobs).toHaveBeenCalledWith({ limit: 1, signal: expect.any(AbortSignal) });
  });

  it("TC-112 rejects a normalized offer attributed to another connector source", async () => {
    const connector: JobConnector = { id: "source-check", sourceId: "remotive", transport: "api", provider: "native", label: "Source check", endpoint: "https://example.com", capabilities: [], fetchJobs: vi.fn().mockResolvedValue([{ ...makeJob("wrong-source"), source: "jobicy" }]) };
    const result = await collectJobs([connector]);
    expect(result.jobs).toEqual([]);
    expect(result.invalid).toBe(1);
    expect(result.connectorStats).toEqual([{ connectorId: "source-check", received: 1, valid: 0, invalid: 1 }]);
  });
});
