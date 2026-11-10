import { afterEach, describe, expect, it, vi } from "vitest";
import { createApifyConnector, normalizeApifyItem } from "./apify";
import type { ApifyFetch } from "../apify/client";
import type { ApifyConfig } from "../apify/config";

const config: ApifyConfig = { runMode: "live", apiToken: "test-token", actorId: "owner~actor", baseUrl: "https://api.apify.com", maxTotalChargeUsd: 0.5, budgetUsd: 1, allowedActors: ["owner~actor"], maxRunsPerCommand: 1, maxItems: 25, timeoutSecs: 300, waitForFinishSecs: 0, maxPolls: 0, input: {} };

afterEach(() => vi.unstubAllGlobals());

function response(body: unknown): Response {
  return { ok: true, status: 200, json: async () => body } as Response;
}

describe("Apify connector", () => {
  it("TC-045 normalizes the common actor job shape and rejects incomplete items", () => {
    expect(normalizeApifyItem({ id: 10, title: "Backend Engineer", companyName: "Example", jobUrl: "https://example.com/jobs/10", location: "Argentina", workMode: "hybrid", skills: ["TypeScript", "React"], description: "<p>Build APIs</p>", postedAt: "2026-11-09T00:00:00.000Z" })).toMatchObject({ externalId: "10", source: "apify", sourceLabel: "Apify", title: "Backend Engineer", company: "Example", workMode: "Híbrido", tags: ["TypeScript", "React"] });
    expect(normalizeApifyItem({ title: "", position: "Engineer", company: "", companyName: "Example", url: "https://example.com/jobs/11", tags: ["React", 1], workMode: "" })).toMatchObject({ title: "Engineer", company: "Example", workMode: "No informado", tags: ["React"] });
    expect(normalizeApifyItem({ title: "Missing URL" })).toBeNull();
    expect(normalizeApifyItem(null)).toBeNull();
    expect(normalizeApifyItem({ title: "Bad URL", company: "Example", url: "not-a-url" })).toBeNull();
  });

  it("TC-046 collects normalized items and records the observed run", async () => {
    const fetcher = vi.fn<ApifyFetch>().mockResolvedValueOnce(response({ id: "run-001", actId: "owner~actor", status: "SUCCEEDED", startedAt: "2026-11-10T00:00:00.000Z", finishedAt: "2026-11-10T00:01:00.000Z", defaultDatasetId: "dataset-001", usage: { ACTOR_COMPUTE_UNITS: 0.1 }, usageTotalUsd: 0.02 })).mockResolvedValueOnce(response([{ id: "10", title: "Backend Engineer", company: "Example", url: "https://example.com/jobs/10" }, { title: "Invalid" }]));
    const recordUsage = vi.fn();
    const jobs = await createApifyConnector(config, { fetcher, recordUsage }).fetchJobs({ query: "React", limit: 5 });
    expect(jobs).toMatchObject({ jobs: [{ externalId: "10", sourceLabel: "Apify" }], received: 2, invalid: 1 });
    expect(fetcher.mock.calls.every(([, init]) => init?.signal instanceof AbortSignal)).toBe(true);
    expect(recordUsage).toHaveBeenCalledWith(expect.objectContaining({ runId: "run-001", itemCount: 2, usageTotalUsd: 0.02 }));
  });

  it("TC-097 forwards the collection abort signal through the HTTP Apify port", async () => {
    const controller = new AbortController();
    const fetcher = vi.fn<ApifyFetch>().mockResolvedValueOnce(response({ id: "run-signal", actId: "owner~actor", status: "SUCCEEDED", startedAt: "2026-11-10T00:00:00.000Z", finishedAt: "2026-11-10T00:01:00.000Z", defaultDatasetId: "dataset-signal" })).mockResolvedValueOnce(response([]));

    await expect(createApifyConnector(config, { fetcher }).fetchJobs({ signal: controller.signal })).resolves.toMatchObject({ jobs: [], received: 0, invalid: 0 });
    expect(fetcher.mock.calls.every(([, init]) => init?.signal === controller.signal)).toBe(true);
  });

  it("TC-102 uses the native cancellable fetch when live collection has a deadline", async () => {
    const controller = new AbortController();
    const fetcher = vi.fn<ApifyFetch>().mockResolvedValueOnce(response({ id: "run-native", actId: "owner~actor", status: "SUCCEEDED", startedAt: "2026-11-10T00:00:00.000Z", finishedAt: "2026-11-10T00:01:00.000Z", defaultDatasetId: "dataset-native" })).mockResolvedValueOnce(response([]));
    vi.stubGlobal("fetch", fetcher);

    await expect(createApifyConnector(config).fetchJobs({ signal: controller.signal })).resolves.toMatchObject({ jobs: [], received: 0, invalid: 0 });
    expect(fetcher.mock.calls.every(([, init]) => init?.signal === controller.signal)).toBe(true);
  });

  it("TC-047 records failed run usage before surfacing the provider error", async () => {
    const fetcher = vi.fn<ApifyFetch>().mockResolvedValueOnce(response({ id: "run-002", actId: "owner~actor", status: "FAILED", startedAt: "2026-11-10T00:00:00.000Z", finishedAt: "2026-11-10T00:01:00.000Z", defaultDatasetId: "dataset-001", usageTotalUsd: 0.03 }));
    const recordUsage = vi.fn();
    await expect(createApifyConnector(config, { fetcher, recordUsage }).fetchJobs()).rejects.toThrow("FAILED");
    expect(recordUsage).toHaveBeenCalledWith(expect.objectContaining({ runId: "run-002", status: "FAILED", itemCount: 0 }));
    const noRecorder = vi.fn<ApifyFetch>().mockResolvedValueOnce(response({ id: "run-003", actId: "owner~actor", status: "SUCCEEDED", startedAt: "2026-11-10T00:00:00.000Z", finishedAt: "2026-11-10T00:01:00.000Z", defaultDatasetId: "dataset-003" })).mockResolvedValueOnce(response([]));
    await expect(createApifyConnector(config, { fetcher: noRecorder }).fetchJobs()).resolves.toMatchObject({ jobs: [], received: 0, invalid: 0 });
    const plainFailure = vi.fn<ApifyFetch>().mockResolvedValue({ ok: false, status: 503, json: async () => ({}) } as Response);
    await expect(createApifyConnector(config, { fetcher: plainFailure }).fetchJobs()).rejects.toThrow("HTTP 503");
  });

  it("TC-055 enforces the per-command run limit without retrying", async () => {
    const fetcher = vi.fn<ApifyFetch>().mockResolvedValueOnce(response({ id: "run-004", actId: "owner~actor", status: "SUCCEEDED", startedAt: "2026-11-10T00:00:00.000Z", finishedAt: "2026-11-10T00:01:00.000Z", defaultDatasetId: "dataset-004" })).mockResolvedValueOnce(response([]));
    const connector = createApifyConnector({ ...config, maxRunsPerCommand: 1 }, { fetcher });
    await expect(connector.fetchJobs()).resolves.toMatchObject({ jobs: [], received: 0, invalid: 0 });
    await expect(connector.fetchJobs()).rejects.toThrow("máximo de ejecuciones");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
