import { randomUUID } from "node:crypto";
import { lstat, mkdir, readFile, readdir, rename, rmdir, unlink, writeFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { dirname, resolve } from "node:path";
import { z } from "zod";
import type { JobConnector } from "@/lib/connectors/contracts";
import type { CollectionResult } from "./collection";
import { canonicalizeUrl } from "./normalize";
import { mergeKnownFacts } from "./catalog-lifecycle";
import { matchesRemovedOffer } from "./removed-offers";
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
  removedOffers: z.array(z.object({
    id: z.string(), urls: z.array(z.string().url()).min(1),
    identities: z.array(z.object({ source: z.string(), externalId: z.string() })).min(1),
    firstSavedAt: z.string().datetime(), removedAt: z.string().datetime(),
  })).optional(),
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

/** Prevent dev/start and the CLI from silently selecting different catalogs. */
export function assertSharedCatalogEnv(root: string) {
  for (const name of [".env.development", ".env.production", ".env.development.local", ".env.production.local"]) {
    const file = resolve(/* turbopackIgnore: true */ root, name);
    if (!existsSync(file)) continue;
    const env = parseEnv(readFileSync(/* turbopackIgnore: true */ file, "utf8"));
    if ("RADAR_LOCAL_DATA_FILE" in env || "RADAR_DATA_MODE" in env) throw new Error("CATALOG_ENV_CONFLICT");
  }
}

/** Allows isolated tests to use another ignored file while keeping production data under data/local/. */
export function getLocalCatalogPath(): string {
  assertSharedCatalogEnv(process.cwd());
  const configured = process.env.RADAR_LOCAL_DATA_FILE?.trim();
  if (!configured) return localCatalogPath;
  const localDirectory = resolve(process.cwd(), "data", "local");
  const candidate = resolve(/* turbopackIgnore: true */ process.cwd(), configured);
  if (!candidate.startsWith(`${localDirectory}${process.platform === "win32" ? "\\" : "/"}`)) throw new Error("INVALID_CATALOG_PATH");
  return candidate;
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

/** Reads the ignored local catalog file; a missing file means an empty catalog. */
export async function readLocalCatalog(filePath = getLocalCatalogPath()): Promise<LocalCatalogState | null> {
  try {
    const raw = await readFile(/* turbopackIgnore: true */ filePath, "utf8");
    return localStateSchema.parse(JSON.parse(raw) as unknown);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && (error as { code?: string }).code === "ENOENT") return null;
    throw error;
  }
}

async function writeLocalCatalog(state: LocalCatalogState, filePath: string): Promise<void> {
  const directory = dirname(filePath);
  await mkdir(directory, { recursive: true });
  const temporaryPath = `${filePath}.${process.pid}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporaryPath, `${JSON.stringify({ ...state, updatedAt: new Date().toISOString() }, null, 2)}\n`, "utf8");
    await rename(temporaryPath, filePath);
  } finally {
    await unlink(temporaryPath).catch(() => undefined);
  }
}

let mutationQueue = Promise.resolve();

/** Check before rename (Windows can replace a file). Only reap a confirmed dead owner's marker. */
async function lockPresent(lock: string): Promise<boolean> {
  try {
    const info = await lstat(lock);
    if (!info.isDirectory() || info.isSymbolicLink()) throw new Error("INVALID_CATALOG_LOCK");
    const entries = await readdir(lock);
    if (entries.length === 0) {
      await rmdir(lock);
      return false;
    }
    const owner = entries[0];
    const match = /^([1-9]\d*)-[a-f0-9-]{36}$/.exec(owner);
    if (entries.length !== 1 || !match) throw new Error("INVALID_CATALOG_LOCK");
    try {
      process.kill(Number(match[1]), 0);
      return true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ESRCH") return true;
    }
    await unlink(resolve(lock, owner));
    await rmdir(lock);
    return false;
  } catch (error) {
    // Other contenders may already have recovered the directory or acquired it.
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") return false;
    if (!["ENOTEMPTY", "EEXIST", "EPERM"].includes(code ?? "")) throw error;
    return true;
  }
}

/** Publish a nonempty directory atomically. A live writer never expires by age. */
async function withFileLock<T>(filePath: string, work: () => Promise<T>): Promise<T> {
  const lock = filePath + ".lock";
  const owner = process.pid + "-" + randomUUID();
  const pending = lock + "." + owner;
  await mkdir(dirname(filePath), { recursive: true });
  await mkdir(pending);
  let acquired = false;
  try {
    await writeFile(resolve(pending, owner), "");
    const deadline = Date.now() + 10_000;
    while (!acquired) {
      if (!(await lockPresent(lock))) {
        try {
          await rename(pending, lock);
          acquired = true;
          break;
        } catch (error) {
          if (!["EEXIST", "ENOTEMPTY", "EPERM", "EACCES", "ENOTDIR"].includes((error as NodeJS.ErrnoException).code ?? "")) throw error;
        }
      }
      if (Date.now() >= deadline) throw new Error("CATALOG_BUSY");
      await new Promise((done) => setTimeout(done, 25));
    }
    return await work();
  } finally {
    const directory = acquired ? lock : pending;
    await unlink(resolve(directory, owner)).catch(() => undefined);
    // An empty directory may already have been replaced by the next writer.
    await rmdir(directory).catch(() => undefined);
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
      // Return this transaction's disk snapshot before a later writer can replace it.
      const persisted = await readLocalCatalog(filePath);
      if (!persisted) throw new Error("READBACK_MISMATCH");
      return persisted;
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
      if (matchesRemovedOffer(state.removedOffers, incoming)) throw new Error("OFFER_REMOVED");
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
  let found = false;
  await updateLocalCatalog((state) => {
    if (!state.jobs.some((job) => job.id === jobId)) return state;
    found = true;
    const ids = new Set(state.savedJobIds);
    if (saved) ids.add(jobId); else ids.delete(jobId);
    return { ...state, savedJobIds: [...ids] };
  });
  return found;
}
