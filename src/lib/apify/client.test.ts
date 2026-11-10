import { describe, expect, it, vi } from "vitest";
import { abortable, ApifyRunError, createApifyClient, runApifyActor, type ApifyClientFactory, type ApifyFetch } from "./client";
import type { ApifyConfig } from "./config";

const config: ApifyConfig = { runMode: "live", apiToken: "test-token", actorId: "owner~actor", baseUrl: "https://api.apify.com", maxTotalChargeUsd: 0.5, budgetUsd: 1, allowedActors: ["owner~actor"], maxRunsPerCommand: 1, maxItems: 25, timeoutSecs: 300, waitForFinishSecs: 0, maxPolls: 1, input: {} };

function response(body: unknown, ok = true, status = 200): Response {
  return { ok, status, json: async () => body } as Response;
}

function runPayload(overrides: Record<string, unknown> = {}) {
  return { id: "run-001", actId: "owner~actor", status: "SUCCEEDED", startedAt: "2026-11-10T00:00:00.000Z", finishedAt: "2026-11-10T00:01:00.000Z", defaultDatasetId: "dataset-001", usage: { ACTOR_COMPUTE_UNITS: 0.1 }, ...overrides };
}

describe("Apify REST client", () => {
  it("TC-041 starts a capped run and fetches its dataset", async () => {
    const fetcher = vi.fn<ApifyFetch>().mockResolvedValueOnce(response(runPayload())).mockResolvedValueOnce(response([{ title: "Role" }]));
    const result = await runApifyActor(config, { query: "React" }, fetcher);
    expect(result.items).toEqual([{ title: "Role" }]);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(String(fetcher.mock.calls[0][0])).toContain("maxTotalChargeUsd=0.5");
    expect((fetcher.mock.calls[0][1] as RequestInit).headers).toMatchObject({ Authorization: "Bearer test-token" });
  });

  it("TC-042 waits for a non-terminal run before reading the dataset", async () => {
    const fetcher = vi.fn<ApifyFetch>().mockResolvedValueOnce(response(runPayload({ status: "RUNNING" }))).mockResolvedValueOnce(response(runPayload())).mockResolvedValueOnce(response([]));
    const result = await runApifyActor({ ...config, maxPolls: 1 }, {}, fetcher);
    expect(result.items).toEqual([]);
    expect(fetcher).toHaveBeenCalledTimes(3);
    expect(String(fetcher.mock.calls[1][0])).toContain("/v2/actor-runs/run-001");
  });

  it("TC-043 reports HTTP failures and non-successful runs without exposing token", async () => {
    const httpFailure = vi.fn<ApifyFetch>().mockResolvedValue(response({ message: "no" }, false, 429));
    await expect(runApifyActor(config, {}, httpFailure)).rejects.toThrow("HTTP 429");
    const failed = vi.fn<ApifyFetch>().mockResolvedValue(response(runPayload({ status: "FAILED" })));
    await expect(runApifyActor(config, {}, failed)).rejects.toBeInstanceOf(ApifyRunError);
    await expect(runApifyActor(config, {}, failed)).rejects.toThrow("FAILED");
  });

  it("TC-044 rejects disabled execution and invalid output contracts", async () => {
    const fetcher = vi.fn<ApifyFetch>();
    await expect(runApifyActor({ ...config, runMode: "disabled" }, {}, fetcher)).rejects.toThrow("modo live");
    const missingDataset = vi.fn<ApifyFetch>().mockResolvedValue(response(runPayload({ defaultDatasetId: null })));
    await expect(runApifyActor(config, {}, missingDataset)).rejects.toBeInstanceOf(ApifyRunError);
    const invalidDataset = vi.fn<ApifyFetch>().mockResolvedValueOnce(response(runPayload())).mockResolvedValueOnce(response({ not: "a list" }));
    await expect(runApifyActor(config, {}, invalidDataset)).rejects.toThrow("lista");
    const datasetFailure = vi.fn<ApifyFetch>().mockResolvedValueOnce(response(runPayload())).mockResolvedValueOnce(response({}, false, 500));
    await expect(runApifyActor(config, {}, datasetFailure)).rejects.toThrow("no pudo leer el dataset");
  });

  it("TC-053 uses the official apify-client adapter when no REST test transport is injected", async () => {
    const actorCall = vi.fn().mockResolvedValue(runPayload({ startedAt: new Date("2026-11-10T00:00:00.000Z"), finishedAt: new Date("2026-11-10T00:01:00.000Z"), usageTotalUsd: 0.12 }));
    const listItems = vi.fn().mockResolvedValue({ items: [{ title: "Role" }] });
    const factory = vi.fn<ApifyClientFactory>().mockReturnValue({
      actor: () => ({ call: actorCall }),
      run: () => ({ get: vi.fn() }),
      dataset: () => ({ listItems }),
    });
    const result = await runApifyActor(config, { query: "React" }, undefined, factory);
    expect(result.items).toEqual([{ title: "Role" }]);
    expect(factory).toHaveBeenCalledWith(config);
    expect(actorCall).toHaveBeenCalledWith({ query: "React" }, expect.objectContaining({ maxTotalChargeUsd: 0.5, maxItems: 25, log: null }));
    expect(listItems).toHaveBeenCalledWith({ clean: true, limit: 25 });
    expect(createApifyClient(config)).toBeTruthy();
  });

  it("TC-054 preserves SDK run receipts across polling and dataset failures", async () => {
    const running = runPayload({ status: "RUNNING", finishedAt: null });
    const failed = runPayload({ status: "FAILED" });
    const poll = vi.fn().mockResolvedValue(failed);
    const failedFactory = vi.fn<ApifyClientFactory>().mockReturnValue({ actor: () => ({ call: vi.fn().mockResolvedValue(running) }), run: () => ({ get: poll }), dataset: () => ({ listItems: vi.fn() }) });
    await expect(runApifyActor(config, {}, undefined, failedFactory)).rejects.toBeInstanceOf(ApifyRunError);
    expect(poll).toHaveBeenCalledWith({ waitForFinish: 0 });

    const noRunFactory = vi.fn<ApifyClientFactory>().mockReturnValue({ actor: () => ({ call: vi.fn().mockResolvedValue(running) }), run: () => ({ get: vi.fn().mockResolvedValue(undefined) }), dataset: () => ({ listItems: vi.fn() }) });
    await expect(runApifyActor(config, {}, undefined, noRunFactory)).rejects.toThrow("no devolvió el run");

    const missingDatasetFactory = vi.fn<ApifyClientFactory>().mockReturnValue({ actor: () => ({ call: vi.fn().mockResolvedValue(runPayload({ defaultDatasetId: null })) }), run: () => ({ get: vi.fn() }), dataset: () => ({ listItems: vi.fn() }) });
    await expect(runApifyActor(config, {}, undefined, missingDatasetFactory)).rejects.toThrow("dataset por defecto");

    const invalidItemsFactory = vi.fn<ApifyClientFactory>().mockReturnValue({ actor: () => ({ call: vi.fn().mockResolvedValue(runPayload()) }), run: () => ({ get: vi.fn() }), dataset: () => ({ listItems: vi.fn().mockResolvedValue({ items: { invalid: true } }) }) });
    await expect(runApifyActor(config, {}, undefined, invalidItemsFactory)).rejects.toThrow("lista");

    const datasetFailureFactory = vi.fn<ApifyClientFactory>().mockReturnValue({ actor: () => ({ call: vi.fn().mockResolvedValue(runPayload()) }), run: () => ({ get: vi.fn() }), dataset: () => ({ listItems: vi.fn().mockRejectedValue(new Error("dataset unavailable")) }) });
    await expect(runApifyActor(config, {}, undefined, datasetFailureFactory)).rejects.toThrow("no pudo leer el dataset");

    const invalidRunFactory = vi.fn<ApifyClientFactory>().mockReturnValue({ actor: () => ({ call: vi.fn().mockResolvedValue(null) }), run: () => ({ get: vi.fn() }), dataset: () => ({ listItems: vi.fn() }) });
    await expect(runApifyActor(config, {}, undefined, invalidRunFactory)).rejects.toThrow("run válido");
  });

  it("TC-099 aborts an SDK request before it can keep a collection open", async () => {
    const alreadyAborted = new AbortController();
    alreadyAborted.abort(new Error("cancelled before start"));
    const factory = vi.fn<ApifyClientFactory>().mockReturnValue({ actor: () => ({ call: vi.fn().mockReturnValue(new Promise(() => undefined)) }), run: () => ({ get: vi.fn() }), dataset: () => ({ listItems: vi.fn() }) });
    await expect(runApifyActor(config, {}, undefined, factory, alreadyAborted.signal)).rejects.toThrow("cancelled before start");

    const controller = new AbortController();
    const pending = runApifyActor(config, {}, undefined, factory, controller.signal);
    controller.abort("cancelled during request");
    await expect(pending).rejects.toThrow("cancelada");

    const directAlreadyAborted = new AbortController();
    directAlreadyAborted.abort(new Error("direct cancellation"));
    await expect(abortable(Promise.resolve("ignored"), directAlreadyAborted.signal)).rejects.toThrow("direct cancellation");
    const directCompleteController = new AbortController();
    await expect(abortable(Promise.resolve("complete"), directCompleteController.signal)).resolves.toBe("complete");
    const directFallbackAlreadyAborted = new AbortController();
    directFallbackAlreadyAborted.abort("fallback cancellation");
    await expect(abortable(Promise.resolve("ignored"), directFallbackAlreadyAborted.signal)).rejects.toThrow("cancelada");
    const directController = new AbortController();
    const directPending = abortable(new Promise(() => undefined), directController.signal);
    directController.abort("direct cancellation");
    await expect(directPending).rejects.toThrow("cancelada");
    const directErrorController = new AbortController();
    const directErrorPending = abortable(new Promise(() => undefined), directErrorController.signal);
    directErrorController.abort(new Error("direct error cancellation"));
    await expect(directErrorPending).rejects.toThrow("direct error cancellation");
  });

  it("TC-105 preserves the observed REST run receipt when polling is cancelled", async () => {
    const controller = new AbortController();
    const fetcher = vi.fn<ApifyFetch>()
      .mockResolvedValueOnce(response(runPayload({ status: "RUNNING" })))
      .mockImplementationOnce((_url, init) => new Promise<Response>((_resolve, reject) => {
        if (init?.signal?.aborted) {
          reject(new Error("request cancelled"));
          return;
        }
        init?.signal?.addEventListener("abort", () => reject(new Error("request cancelled")), { once: true });
      }));
    const pending = runApifyActor({ ...config, maxPolls: 1 }, {}, fetcher, undefined, controller.signal);

    controller.abort("cancelled after run receipt");

    await expect(pending).rejects.toMatchObject({ name: "ApifyRunError", run: expect.objectContaining({ id: "run-001" }) });

    const failedPoll = vi.fn<ApifyFetch>()
      .mockResolvedValueOnce(response(runPayload({ status: "RUNNING" })))
      .mockResolvedValueOnce(response({ message: "poll failed" }, false, 500));
    await expect(runApifyActor({ ...config, maxPolls: 1 }, {}, failedPoll)).rejects.toThrow("HTTP 500");

    const sdkAbortController = new AbortController();
    let resolvePollStarted: (() => void) | undefined;
    const pollStarted = new Promise<void>((resolve) => { resolvePollStarted = resolve; });
    const sdkPoll = vi.fn().mockImplementation(() => new Promise<unknown>((_resolve, reject) => {
      resolvePollStarted?.();
      if (sdkAbortController.signal.aborted) {
        reject(new Error("poll cancelled"));
        return;
      }
      sdkAbortController.signal.addEventListener("abort", () => reject(new Error("poll cancelled")), { once: true });
    }));
    const sdkAbortFactory = vi.fn<ApifyClientFactory>().mockReturnValue({ actor: () => ({ call: vi.fn().mockResolvedValue(runPayload({ status: "RUNNING" })) }), run: () => ({ get: sdkPoll }), dataset: () => ({ listItems: vi.fn() }) });
    const sdkPending = runApifyActor({ ...config, maxPolls: 1 }, {}, undefined, sdkAbortFactory, sdkAbortController.signal);
    await pollStarted;
    sdkAbortController.abort("sdk poll cancelled");
    await expect(sdkPending).rejects.toMatchObject({ name: "ApifyRunError", run: expect.objectContaining({ id: "run-001" }) });

    const sdkFailureFactory = vi.fn<ApifyClientFactory>().mockReturnValue({ actor: () => ({ call: vi.fn().mockResolvedValue(runPayload({ status: "RUNNING" })) }), run: () => ({ get: vi.fn().mockRejectedValue(new Error("sdk poll failed")) }), dataset: () => ({ listItems: vi.fn() }) });
    await expect(runApifyActor({ ...config, maxPolls: 1 }, {}, undefined, sdkFailureFactory)).rejects.toThrow("sdk poll failed");
  });
});
