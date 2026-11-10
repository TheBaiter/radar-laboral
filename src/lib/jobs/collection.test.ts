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
    const successful: JobConnector = { id: "ok", label: "OK", endpoint: "https://example.com", capabilities: [], fetchJobs: vi.fn().mockResolvedValue([first, duplicate, invalid]) };
    const failed: JobConnector = { id: "down", label: "Down", endpoint: "https://down.example.com", capabilities: [], fetchJobs: vi.fn().mockRejectedValue(new Error("provider down")) };

    const result = await collectJobs([successful, failed], { limit: 3 });

    expect(successful.fetchJobs).toHaveBeenCalledWith({ limit: 3 });
    expect(result.received).toBe(3);
    expect(result.valid).toBe(2);
    expect(result.invalid).toBe(1);
    expect(result.duplicates).toBe(1);
    expect(result.jobs).toHaveLength(1);
    expect(result.jobs[0].id).toBe("test:one");
    expect(result.failures).toEqual([{ connectorId: "down", reason: expect.any(Error) }]);
  });

  it("TC-023 supports an empty connector list and the default context", async () => {
    const connector: JobConnector = { id: "empty", label: "Empty", endpoint: "https://example.com", capabilities: [], fetchJobs: vi.fn().mockResolvedValue([]) };

    await expect(collectJobs([connector])).resolves.toMatchObject({ jobs: [], received: 0, valid: 0, invalid: 0, duplicates: 0, failures: [] });
    expect(connector.fetchJobs).toHaveBeenCalledWith({});
    await expect(collectJobs([])).resolves.toMatchObject({ jobs: [], received: 0, valid: 0, invalid: 0, duplicates: 0, failures: [] });
  });

  it("TC-072 gives providers a bounded signal when a collection deadline is configured", async () => {
    const connector: JobConnector = { id: "bounded", label: "Bounded", endpoint: "https://example.com", capabilities: [], fetchJobs: vi.fn().mockResolvedValue([]) };

    await collectJobs([connector], { limit: 1, timeoutMs: 1000 });

    expect(connector.fetchJobs).toHaveBeenCalledWith({ limit: 1, signal: expect.any(AbortSignal) });
  });

  it("TC-096 preserves adapter discard metrics in the shared collection result", async () => {
    const job = makeJob("adapter-valid");
    const connector: JobConnector = { id: "adapter", label: "Adapter", endpoint: "https://example.com", capabilities: [], fetchJobs: vi.fn().mockResolvedValue({ jobs: [job], received: 3, invalid: 2 }) };

    await expect(collectJobs([connector])).resolves.toMatchObject({ received: 3, valid: 1, invalid: 2, duplicates: 0, jobs: [expect.objectContaining({ externalId: "adapter-valid" })] });
  });

  it("TC-104 excludes an all-invalid provider from stale-row cleanup while accepting an empty response", async () => {
    const invalidOnly: JobConnector = { id: "invalid-only", label: "Invalid only", endpoint: "https://example.com", capabilities: [], fetchJobs: vi.fn().mockResolvedValue({ jobs: [], received: 3, invalid: 3 }) };
    const empty: JobConnector = { id: "empty", label: "Empty", endpoint: "https://example.com", capabilities: [], fetchJobs: vi.fn().mockResolvedValue([]) };

    const result = await collectJobs([invalidOnly, empty]);

    expect(result.sourceStats).toEqual([
      { connectorId: "invalid-only", received: 3, valid: 0, invalid: 3, complete: false },
      { connectorId: "empty", received: 0, valid: 0, invalid: 0, complete: true },
    ]);
  });

  it("TC-106 excludes a partially invalid provider from stale-row cleanup", async () => {
    const partiallyInvalid: JobConnector = { id: "partial", label: "Partial", endpoint: "https://example.com", capabilities: [], fetchJobs: vi.fn().mockResolvedValue({ jobs: [makeJob("valid")], received: 2, invalid: 1 }) };

    const result = await collectJobs([partiallyInvalid]);

    expect(result.sourceStats).toEqual([{ connectorId: "partial", received: 2, valid: 1, invalid: 1, complete: false }]);
  });
});
