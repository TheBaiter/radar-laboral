import { ApifyClient, type ActorCallOptions } from "apify-client";
import { z } from "zod";
import type { ApifyConfig } from "./config";

const usageMetricsSchema = z.record(z.string(), z.number().nonnegative().nullable().optional()).nullable().optional();

export const apifyRunSchema = z.object({
  id: z.string().min(1),
  actId: z.string().nullish(),
  status: z.string().min(1),
  startedAt: z.string().datetime().nullish(),
  finishedAt: z.string().datetime().nullish(),
  defaultDatasetId: z.string().nullish(),
  stats: z.object({ runTimeSecs: z.number().nonnegative().nullish() }).passthrough().nullish(),
  usage: usageMetricsSchema,
  usageUsd: usageMetricsSchema,
  usageTotalUsd: z.number().nonnegative().nullish(),
}).passthrough();

export type ApifyRun = z.infer<typeof apifyRunSchema>;
export type ApifyFetch = typeof fetch;
export type ApifyClientPort = {
  actor: (actorId: string) => { call: (input: Record<string, unknown>, options: ActorCallOptions) => Promise<unknown> };
  run: (runId: string) => { get: (options?: { waitForFinish?: number }) => Promise<unknown | undefined> };
  dataset: (datasetId: string) => { listItems: (options?: { clean?: boolean; limit?: number }) => Promise<{ items: unknown[] }> };
};
export type ApifyClientFactory = (config: ApifyConfig) => ApifyClientPort;

export class ApifyRunError extends Error {
  constructor(message: string, readonly run: ApifyRun) {
    super(message);
    this.name = "ApifyRunError";
  }
}

function isTerminal(status: string): boolean {
  return ["SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT", "TIMING-OUT", "ABORTING"].includes(status);
}

async function requestJson(fetcher: ApifyFetch, url: string, config: ApifyConfig, init: RequestInit = {}): Promise<unknown> {
  const signal = init.signal ?? AbortSignal.timeout(Math.max(10, config.waitForFinishSecs + 10) * 1000);
  const response = await fetcher(url, {
    ...init,
    headers: { Accept: "application/json", Authorization: `Bearer ${config.apiToken}`, ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers },
    cache: "no-store",
    signal,
  });
  if (!response.ok) throw new Error(`Apify respondió HTTP ${response.status}`);
  return response.json();
}

/** Adds caller cancellation to SDK promises that do not expose a native signal option. */
export function abortable<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(signal.reason instanceof Error ? signal.reason : new Error("La consulta a Apify fue cancelada"));
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(signal.reason instanceof Error ? signal.reason : new Error("La consulta a Apify fue cancelada"));
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener("abort", onAbort));
  });
}

function buildRunUrl(config: ApifyConfig): string {
  const url = new URL(`/v2/actors/${encodeURIComponent(config.actorId!)}/runs`, config.baseUrl);
  url.searchParams.set("waitForFinish", String(config.waitForFinishSecs));
  url.searchParams.set("maxTotalChargeUsd", String(config.maxTotalChargeUsd));
  url.searchParams.set("maxItems", String(config.maxItems));
  url.searchParams.set("timeoutSecs", String(config.timeoutSecs));
  return url.toString();
}

async function waitForRun(fetcher: ApifyFetch, config: ApifyConfig, run: ApifyRun, signal?: AbortSignal): Promise<ApifyRun> {
  let current = run;
  for (let attempt = 0; attempt < config.maxPolls && !isTerminal(current.status); attempt += 1) {
    const url = new URL(`/v2/actor-runs/${encodeURIComponent(current.id)}`, config.baseUrl);
    url.searchParams.set("waitForFinish", String(config.waitForFinishSecs));
    try {
      current = apifyRunSchema.parse(await requestJson(fetcher, url.toString(), config, { signal }));
    } catch (error) {
      if (signal?.aborted) throw new ApifyRunError("Apify fue cancelado después de iniciar el Actor", current);
      throw error;
    }
  }
  return current;
}

function normalizeRunDates(value: unknown): unknown {
  if (!(value instanceof Date)) return value;
  return value.toISOString();
}

function parseSdkRun(value: unknown): ApifyRun {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Apify no devolvió un run válido");
  const raw = value as Record<string, unknown>;
  return apifyRunSchema.parse({
    ...raw,
    startedAt: normalizeRunDates(raw.startedAt),
    finishedAt: normalizeRunDates(raw.finishedAt),
  });
}

export function createApifyClient(config: ApifyConfig): ApifyClientPort {
  return new ApifyClient({ token: config.apiToken, baseUrl: config.baseUrl, timeoutSecs: config.timeoutSecs }) as unknown as ApifyClientPort;
}

async function runWithSdk(config: ApifyConfig, input: Record<string, unknown>, createClient: ApifyClientFactory, signal?: AbortSignal): Promise<{ run: ApifyRun; items: unknown[] }> {
  const client = createClient(config);
  let current = parseSdkRun(await abortable(client.actor(config.actorId!).call(input, {
    waitSecs: config.waitForFinishSecs,
    maxTotalChargeUsd: config.maxTotalChargeUsd,
    maxItems: config.maxItems,
    timeout: config.timeoutSecs,
    log: null,
  }), signal));
  for (let attempt = 0; attempt < config.maxPolls && !isTerminal(current.status); attempt += 1) {
    let next: unknown | undefined;
    try {
      next = await abortable(client.run(current.id).get({ waitForFinish: config.waitForFinishSecs }), signal);
    } catch (error) {
      if (signal?.aborted) throw new ApifyRunError("Apify fue cancelado después de iniciar el Actor", current);
      throw error;
    }
    if (!next) throw new ApifyRunError("Apify no devolvió el run durante la espera", current);
    current = parseSdkRun(next);
  }
  if (current.status !== "SUCCEEDED") throw new ApifyRunError(`Apify terminó con estado ${current.status}`, current);
  if (!current.defaultDatasetId) throw new ApifyRunError("Apify no devolvió un dataset por defecto", current);
  let dataset: { items: unknown[] };
  try {
    dataset = await abortable(client.dataset(current.defaultDatasetId).listItems({ clean: true, limit: config.maxItems }), signal);
  } catch {
    throw new ApifyRunError("Apify no pudo leer el dataset después de ejecutar el Actor", current);
  }
  if (!Array.isArray(dataset.items)) throw new ApifyRunError("El dataset de Apify no devolvió una lista", current);
  return { run: current, items: dataset.items };
}

/** Starts an explicitly enabled Actor, waits within the configured bound, and fetches its default dataset. */
export async function runApifyActor(config: ApifyConfig, input: Record<string, unknown>, fetcher?: ApifyFetch, createClient: ApifyClientFactory = createApifyClient, signal?: AbortSignal): Promise<{ run: ApifyRun; items: unknown[] }> {
  if (config.runMode !== "live" || !config.apiToken || !config.actorId || !config.maxTotalChargeUsd) {
    throw new Error("Apify no está habilitado en modo live");
  }
  if (!fetcher) return runWithSdk(config, input, createClient, signal);
  const run = await waitForRun(fetcher, config, apifyRunSchema.parse(await requestJson(fetcher, buildRunUrl(config), config, { method: "POST", body: JSON.stringify(input), signal })), signal);
  if (run.status !== "SUCCEEDED") throw new ApifyRunError(`Apify terminó con estado ${run.status}`, run);
  if (!run.defaultDatasetId) throw new ApifyRunError("Apify no devolvió un dataset por defecto", run);

  const datasetUrl = new URL(`/v2/datasets/${encodeURIComponent(run.defaultDatasetId)}/items`, config.baseUrl);
  datasetUrl.searchParams.set("clean", "true");
  datasetUrl.searchParams.set("format", "json");
  datasetUrl.searchParams.set("limit", String(config.maxItems));
  let items: unknown;
  try {
    items = await requestJson(fetcher, datasetUrl.toString(), config, { signal });
  } catch {
    throw new ApifyRunError("Apify no pudo leer el dataset después de ejecutar el Actor", run);
  }
  if (!Array.isArray(items)) throw new ApifyRunError("El dataset de Apify no devolvió una lista", run);
  return { run, items };
}
