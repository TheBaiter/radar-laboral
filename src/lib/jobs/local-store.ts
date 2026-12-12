import { randomUUID } from "node:crypto";
import { mkdir, open, readFile, rename, stat, unlink, writeFile } from "node:fs/promises";
import { accessSync, constants } from "node:fs";
import { dirname, resolve } from "node:path";
import { z } from "zod";
import type { JobConnector } from "@/lib/connectors/contracts";
import type { CollectionResult } from "./collection";
import { canonicalizeUrl } from "./normalize";
import { mergeKnownFacts } from "./catalog-lifecycle";
import type { SearchCriteria } from "./search-contract";
import { jobSchema, type Job } from "./types";

const localStateSchema = z.object({
  version: z.literal(1),
  updatedAt: z.string(),
  jobs: z.array(jobSchema),
  sourceLinks: z.array(z.object({
    jobId: z.string(), source: z.string(), externalId: z.string(), sourceUrl: z.string().url(), lastSeenAt: z.string(),
  })),
  sourceRuns: z.array(z.object({
    id: z.string(), source: z.string(), sourceLabel: z.string(), status: z.enum(["running", "completed", "failed", "rate_limited"]),
    startedAt: z.string(), finishedAt: z.string().nullable(), fetchedCount: z.number().int().nonnegative(),
    insertedCount: z.number().int().nonnegative(), updatedCount: z.number().int().nonnegative(),
    errorCount: z.number().int().nonnegative(), errorMessage: z.string().nullable(), criteria: z.record(z.string(), z.unknown()),
  })),
  savedJobIds: z.array(z.string()),
  selections: z.array(z.object({
    jobId: z.string(), selectionState: z.enum(["selected", "cleared"]), selectedAt: z.string().nullable(),
    updatedAt: z.string(), version: z.number().int().nonnegative(), lastIdempotencyKey: z.string().nullable(),
  })),
  externalStatuses: z.array(z.object({
    jobId: z.string(), status: z.string(), channel: z.string().nullable(), evidenceSource: z.string(),
    evidenceRef: z.string(), attemptId: z.string().nullable(), reasonCode: z.string().nullable(),
    observedAt: z.string(), version: z.number().int().nonnegative(), lastIdempotencyKey: z.string().nullable(),
  })),
});

export type LocalCatalogState = z.infer<typeof localStateSchema>;
export type LocalSourceRun = LocalCatalogState["sourceRuns"][number];
export type SourceRunDiagnostics = {
  state: "ready" | "partial" | "blocked";
  skippedSources: Array<{ source: string; reason: string }>;
  unavailableMethods: string[];
  unsupportedFilters: string[];
};
export type SourcePersistenceStats = { inserted: number; updated: number };
export type PersistenceSummary = {
  insertedOrUpdated: number;
  bySource: Record<string, SourcePersistenceStats>;
};

export const localCatalogPath = resolve(process.cwd(), "data", "local", "catalog.json");

/** Allows isolated tests to use another ignored file while keeping production data under data/local/. */
export function getLocalCatalogPath(): string {
  const configured = process.env.RADAR_LOCAL_DATA_FILE?.trim();
  if (!configured) return localCatalogPath;
  const localDirectory = resolve(process.cwd(), "data", "local");
  const candidate = resolve(/* turbopackIgnore: true */ process.cwd(), configured);
  return candidate === localDirectory || candidate.startsWith(`${localDirectory}${process.platform === "win32" ? "\\" : "/"}`) ? candidate : localCatalogPath;
}

function emptyState(): LocalCatalogState {
  return {
    version: 1,
    updatedAt: new Date(0).toISOString(),
    jobs: [],
    sourceLinks: [],
    sourceRuns: [],
    savedJobIds: [],
    selections: [],
    externalStatuses: [],
  };
}

/** Reads the ignored local catalog file; a missing file means the app is still in demo mode. */
export async function readLocalCatalog(filePath = getLocalCatalogPath()): Promise<LocalCatalogState | null> {
  try {
    const raw = await readFile(/* turbopackIgnore: true */ filePath, "utf8");
    return localStateSchema.parse(JSON.parse(raw) as unknown);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && (error as { code?: string }).code === "ENOENT") return null;
    throw error;
  }
}

/** Synchronous provenance check used only by the metadata helper; request-time readers use readLocalCatalog. */
export function localCatalogExists(filePath = getLocalCatalogPath()): boolean {
  try {
    accessSync(filePath, constants.F_OK);
    return true;
  } catch { return false; }
}

async function writeLocalCatalog(state: LocalCatalogState, filePath: string): Promise<void> {
  const directory = dirname(filePath);
  await mkdir(directory, { recursive: true });
  const temporaryPath = `${filePath}.${process.pid}.${randomUUID()}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify({ ...state, updatedAt: new Date().toISOString() }, null, 2)}\n`, "utf8");
  await rename(temporaryPath, filePath);
}

let mutationQueue = Promise.resolve();

async function withFileLock<T>(filePath: string, work: () => Promise<T>): Promise<T> {
  const lockPath = `${filePath}.lock`;
  await mkdir(dirname(filePath), { recursive: true });
  const deadline = Date.now() + 10_000;
  let handle: Awaited<ReturnType<typeof open>> | undefined;
  while (!handle) {
    try {
      handle = await open(lockPath, "wx");
    } catch (error) {
      const code = error && typeof error === "object" && "code" in error ? (error as { code?: string }).code : undefined;
      if (code !== "EEXIST" || Date.now() >= deadline) throw error;
      try {
        const lock = await stat(lockPath);
        if (Date.now() - lock.mtimeMs > 60_000) await unlink(lockPath);
      } catch (statError) {
        const statCode = statError && typeof statError === "object" && "code" in statError ? (statError as { code?: string }).code : undefined;
        if (statCode !== "ENOENT") throw statError;
      }
      await new Promise((resolvePromise) => setTimeout(resolvePromise, 25));
    }
  }
  try {
    return await work();
  } finally {
    await handle.close();
    await unlink(lockPath).catch(() => undefined);
  }
}

/** Serializes local writes within and across processes so manual requests cannot interleave read/modify/write. */
export async function updateLocalCatalog(
  mutate: (state: LocalCatalogState) => LocalCatalogState | Promise<LocalCatalogState>,
  filePath = getLocalCatalogPath(),
): Promise<LocalCatalogState> {
  const operation = mutationQueue.then(async () => {
    return withFileLock(filePath, async () => {
      const current = await readLocalCatalog(filePath) ?? emptyState();
      const candidate = await mutate(current);
      if (candidate === current) return current;
      const next = localStateSchema.parse(candidate);
      await writeLocalCatalog(next, filePath);
      return next;
    });
  });
  mutationQueue = operation.then(() => undefined, () => undefined);
  return operation;
}

function errorMessage(reason: unknown): string {
  return (reason instanceof Error ? reason.message : String(reason)).slice(0, 500);
}

function diagnosticsReceipt(diagnostics: SourceRunDiagnostics): SourceRunDiagnostics {
  return {
    state: diagnostics.state,
    skippedSources: diagnostics.skippedSources,
    unavailableMethods: diagnostics.unavailableMethods,
    unsupportedFilters: diagnostics.unsupportedFilters,
  };
}

/** Adds technical source/method/provider diagnostics without storing provider payloads or private context. */
export function buildLocalRunCriteria(
  criteria: SearchCriteria,
  connector: Pick<JobConnector, "id" | "sourceId" | "transport" | "provider">,
  diagnostics?: SourceRunDiagnostics,
): Record<string, unknown> {
  return {
    ...criteria,
    execution: {
      source: connector.id,
      sourceFamily: connector.sourceId ?? connector.id,
      method: connector.transport,
      provider: connector.provider,
    },
    ...(diagnostics ? { diagnostics: diagnosticsReceipt(diagnostics) } : {}),
  };
}

/** Persists normalized offers locally, deduplicating by source identity and canonical URL. */
export async function persistJobs(jobs: Job[]): Promise<PersistenceSummary> {
  if (jobs.length === 0) return { insertedOrUpdated: 0, bySource: {} };
  const bySource: Record<string, SourcePersistenceStats> = {};
  let insertedOrUpdated = 0;

  await updateLocalCatalog((state) => {
    const nextJobs = [...state.jobs];
    const nextLinks = [...state.sourceLinks];
    for (const incoming of jobs) {
      const url = canonicalizeUrl(incoming.url);
      const sameSource = nextJobs.find((job) => job.source === incoming.source && job.externalId === incoming.externalId);
      const sameUrl = nextJobs.find((job) => canonicalizeUrl(job.url) === url);
      if (sameSource && sameUrl && sameSource.id !== sameUrl.id) {
        throw new Error(`Identidades en conflicto para ${incoming.source}:${incoming.externalId}`);
      }
      const existing = sameSource ?? sameUrl;
      const now = new Date().toISOString();
      const job = existing && sameSource
        ? mergeKnownFacts(existing, incoming)
        : existing
          ? existing
          : { ...incoming, id: incoming.id || `${incoming.source}:${incoming.externalId}` };
      if (existing) {
        const index = nextJobs.findIndex((candidate) => candidate.id === existing.id);
        if (sameSource && index >= 0) nextJobs[index] = job;
      } else {
        nextJobs.push(job);
      }
      const linkIndex = nextLinks.findIndex((link) => link.source === incoming.source && link.externalId === incoming.externalId);
      const link = { jobId: job.id, source: incoming.source, externalId: incoming.externalId, sourceUrl: incoming.url, lastSeenAt: now };
      if (linkIndex >= 0) nextLinks[linkIndex] = link;
      else nextLinks.push(link);
      insertedOrUpdated += 1;
      const sourceKey = incoming.sourceLabel.toLowerCase();
      const stats = bySource[sourceKey] ?? { inserted: 0, updated: 0 };
      if (existing && sameSource) stats.updated += 1;
      else if (existing) stats.updated += 1;
      else stats.inserted += 1;
      bySource[sourceKey] = stats;
    }
    return { ...state, jobs: nextJobs, sourceLinks: nextLinks };
  });

  return { insertedOrUpdated, bySource };
}

/** Records one technical receipt per connector for the same manual collection that wrote the offers. */
export async function recordSourceRuns(
  connectors: readonly Pick<JobConnector, "id" | "label" | "endpoint" | "sourceId" | "transport" | "provider">[],
  result: CollectionResult,
  startedAt: string,
  criteria: SearchCriteria,
  diagnostics?: SourceRunDiagnostics,
  persistence?: PersistenceSummary,
): Promise<number> {
  const statsByConnector = new Map(result.connectorStats.map((stats) => [stats.connectorId, stats]));
  const failuresByConnector = new Map(result.failures.map((failure) => [failure.connectorId, failure.reason]));
  let recorded = 0;
  await updateLocalCatalog((state) => {
    const sourceRuns = [...state.sourceRuns];
    for (const connector of connectors) {
      const sourceSlug = connector.sourceId && connector.id === connector.sourceId ? connector.sourceId : connector.id;
      const stats = statsByConnector.get(connector.id) ?? { connectorId: connector.id, received: 0, valid: 0, invalid: 0 };
      const failure = failuresByConnector.get(connector.id);
      sourceRuns.push({
        id: `local-run-${randomUUID()}`,
        source: sourceSlug,
        sourceLabel: connector.label,
        status: failure ? "failed" : "completed",
        startedAt,
        finishedAt: new Date().toISOString(),
        fetchedCount: stats.received,
        insertedCount: persistence?.bySource[connector.label.toLowerCase()]?.inserted ?? 0,
        updatedCount: persistence?.bySource[connector.label.toLowerCase()]?.updated ?? 0,
        errorCount: stats.invalid + (failure ? 1 : 0),
        errorMessage: failure ? errorMessage(failure) : null,
        criteria: buildLocalRunCriteria(criteria, connector, diagnostics),
      });
      recorded += 1;
    }
    return { ...state, sourceRuns: sourceRuns.slice(-500) };
  });
  return recorded;
}

export async function listSavedJobIds(): Promise<string[]> {
  return (await readLocalCatalog())?.savedJobIds ?? [];
}

export async function writeSavedJob(jobId: string, saved: boolean): Promise<boolean> {
  const current = await readLocalCatalog();
  if (!current?.jobs.some((job) => job.id === jobId)) return false;
  await updateLocalCatalog((state) => {
    const ids = new Set(state.savedJobIds);
    if (saved) ids.add(jobId); else ids.delete(jobId);
    return { ...state, savedJobIds: [...ids] };
  });
  return true;
}
