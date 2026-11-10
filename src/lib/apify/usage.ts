import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { z } from "zod";

const usageMetricKeys = [
  "ACTOR_COMPUTE_UNITS",
  "DATA_TRANSFER_EXTERNAL_GBYTES",
  "DATA_TRANSFER_INTERNAL_GBYTES",
  "DATASET_READS",
  "DATASET_WRITES",
  "KEY_VALUE_STORE_LISTS",
  "KEY_VALUE_STORE_READS",
  "KEY_VALUE_STORE_WRITES",
  "PROXY_RESIDENTIAL_TRANSFER_GBYTES",
  "PROXY_SERPS",
  "REQUEST_QUEUE_READS",
  "REQUEST_QUEUE_WRITES",
] as const;

const usageMetricsSchema = z.object(Object.fromEntries(usageMetricKeys.map((key) => [key, z.number().nonnegative().optional()]))).passthrough();

export const apifyUsageRecordSchema = z.object({
  version: z.literal(1),
  provider: z.literal("apify"),
  runId: z.string().min(1),
  actorId: z.string().min(1),
  status: z.string().min(1),
  startedAt: z.string().datetime().nullable(),
  finishedAt: z.string().datetime().nullable(),
  recordedAt: z.string().datetime(),
  datasetId: z.string().nullable(),
  itemCount: z.number().int().nonnegative(),
  durationSecs: z.number().nonnegative().nullable(),
  usageTotalUsd: z.number().nonnegative().nullable(),
  usage: usageMetricsSchema,
  usageUsd: usageMetricsSchema,
});

export type ApifyUsageRecord = z.infer<typeof apifyUsageRecordSchema>;

export type ApifyRunUsageSource = {
  id: string;
  actId?: string | null;
  status: string;
  startedAt?: string | null;
  finishedAt?: string | null;
  defaultDatasetId?: string | null;
  stats?: { runTimeSecs?: number | null } | null;
  usage?: Record<string, number | null | undefined> | null;
  usageUsd?: Record<string, number | null | undefined> | null;
  usageTotalUsd?: number | null;
};

export type ApifyUsageSummary = {
  runCount: number;
  successfulRuns: number;
  failedRuns: number;
  knownCostRuns: number;
  unknownCostRuns: number;
  totalUsd: number;
  totalComputeUnits: number;
  totalExternalTransferGbytes: number;
  totalDatasetWrites: number;
  lastRunAt: string | null;
  ledgerStatus: "missing" | "valid" | "invalid";
};

export type ApifyUsageLedger = { records: ApifyUsageRecord[]; status: "missing" | "valid" | "invalid" };

export const defaultApifyUsagePath = resolve(process.cwd(), "data/agent-runs/apify-usage.json");

function metricValue(metrics: Record<string, number | null | undefined> | null | undefined, key: string): number | undefined {
  const value = metrics?.[key];
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : undefined;
}

function normalizeMetrics(metrics: Record<string, number | null | undefined> | null | undefined): Record<string, number> {
  return Object.fromEntries(usageMetricKeys.flatMap((key) => {
    const value = metricValue(metrics, key);
    return value === undefined ? [] : [[key, value]];
  }));
}

/** Converts Apify's run response into a secret-free local usage ledger record. */
export function createApifyUsageRecord(run: ApifyRunUsageSource, itemCount: number, recordedAt = new Date().toISOString()): ApifyUsageRecord {
  return apifyUsageRecordSchema.parse({
    version: 1,
    provider: "apify",
    runId: run.id,
    actorId: run.actId ?? "unknown",
    status: run.status,
    startedAt: run.startedAt ?? null,
    finishedAt: run.finishedAt ?? null,
    recordedAt,
    datasetId: run.defaultDatasetId ?? null,
    itemCount,
    durationSecs: metricValue(run.stats, "runTimeSecs") ?? null,
    usageTotalUsd: typeof run.usageTotalUsd === "number" && Number.isFinite(run.usageTotalUsd) && run.usageTotalUsd >= 0 ? run.usageTotalUsd : null,
    usage: normalizeMetrics(run.usage),
    usageUsd: normalizeMetrics(run.usageUsd),
  });
}

/** Reads only valid local usage records so a malformed ledger never reaches the UI. */
export async function readApifyUsageLedger(filePath = defaultApifyUsagePath): Promise<ApifyUsageLedger> {
  return readLedger(filePath);
}

async function readLedger(filePath: string): Promise<ApifyUsageLedger> {
  try {
    const payload = JSON.parse(await readFile(filePath, "utf8")) as unknown;
    if (!Array.isArray(payload)) return { records: [], status: "invalid" };
    const records = payload.flatMap((candidate) => {
      const parsed = apifyUsageRecordSchema.safeParse(candidate);
      return parsed.success ? [parsed.data] : [];
    });
    return { records: records.length === payload.length ? records : [], status: records.length === payload.length ? "valid" : "invalid" };
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return { records: [], status: "missing" };
    return { records: [], status: "invalid" };
  }
}

/** Appends one observed run without storing the API token or raw actor payload. */
export async function appendApifyUsageRecord(record: ApifyUsageRecord, filePath = defaultApifyUsagePath): Promise<void> {
  const lockPath = `${filePath}.lock`;
  await mkdir(dirname(filePath), { recursive: true });
  let locked = false;
  for (let attempt = 0; attempt < 20 && !locked; attempt += 1) {
    try {
      await mkdir(lockPath);
      await writeFile(`${lockPath}/owner.json`, JSON.stringify({ pid: process.pid, createdAt: Date.now() }), "utf8");
      locked = true;
    } catch (error) {
      if (!(error instanceof Error && "code" in error && error.code === "EEXIST")) throw error;
      try {
        const owner = JSON.parse(await readFile(`${lockPath}/owner.json`, "utf8")) as { createdAt?: number };
        if (typeof owner.createdAt === "number" && Date.now() - owner.createdAt > 300_000) {
          await rm(lockPath, { recursive: true, force: true });
          continue;
        }
      } catch {
        // An unowned or unreadable lock remains active and is never removed blindly.
      }
      await new Promise((resolveDelay) => setTimeout(resolveDelay, 25));
    }
  }
  if (!locked) throw new Error("No se pudo bloquear el ledger local de Apify");
  const temporaryPath = `${filePath}.${process.pid}.tmp`;
  try {
    const current = await readLedger(filePath);
    if (current.status === "invalid") throw new Error("El ledger local de Apify es ilegible y debe revisarse antes de continuar");
    await writeFile(temporaryPath, `${JSON.stringify([...current.records, record], null, 2)}\n`, "utf8");
    await rename(temporaryPath, filePath);
  } finally {
    await rm(temporaryPath, { force: true });
    await rm(lockPath, { recursive: true, force: true });
  }
}

/** Aggregates the local ledger for the `/runs` control surface and CLI summary. */
export function summarizeApifyUsage(records: readonly ApifyUsageRecord[], ledgerStatus: ApifyUsageSummary["ledgerStatus"] = "valid"): ApifyUsageSummary {
  return records.reduce<ApifyUsageSummary>((summary, record) => {
    const totalUsd = record.usageTotalUsd ?? 0;
    const lastRunAt = !summary.lastRunAt || record.recordedAt > summary.lastRunAt ? record.recordedAt : summary.lastRunAt;
    return {
      runCount: summary.runCount + 1,
      successfulRuns: summary.successfulRuns + (record.status === "SUCCEEDED" ? 1 : 0),
      failedRuns: summary.failedRuns + (record.status === "SUCCEEDED" ? 0 : 1),
      knownCostRuns: summary.knownCostRuns + (record.usageTotalUsd === null ? 0 : 1),
      unknownCostRuns: summary.unknownCostRuns + (record.usageTotalUsd === null ? 1 : 0),
      totalUsd: summary.totalUsd + totalUsd,
      totalComputeUnits: summary.totalComputeUnits + (record.usage.ACTOR_COMPUTE_UNITS ?? 0),
      totalExternalTransferGbytes: summary.totalExternalTransferGbytes + (record.usage.DATA_TRANSFER_EXTERNAL_GBYTES ?? 0),
      totalDatasetWrites: summary.totalDatasetWrites + (record.usage.DATASET_WRITES ?? 0),
      lastRunAt,
      ledgerStatus: summary.ledgerStatus,
    };
  }, { runCount: 0, successfulRuns: 0, failedRuns: 0, knownCostRuns: 0, unknownCostRuns: 0, totalUsd: 0, totalComputeUnits: 0, totalExternalTransferGbytes: 0, totalDatasetWrites: 0, lastRunAt: null, ledgerStatus });
}

export async function getApifyUsageSummary(filePath = defaultApifyUsagePath): Promise<ApifyUsageSummary> {
  const ledger = await readLedger(filePath);
  return summarizeApifyUsage(ledger.records, ledger.status);
}
