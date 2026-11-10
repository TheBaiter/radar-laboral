import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { appendApifyUsageRecord, createApifyUsageRecord, getApifyUsageSummary, readApifyUsageLedger, summarizeApifyUsage, type ApifyRunUsageSource } from "./usage";

const run: ApifyRunUsageSource = {
  id: "run-001",
  actId: "owner~jobs",
  status: "SUCCEEDED",
  startedAt: "2026-11-10T00:00:00.000Z",
  finishedAt: "2026-11-10T00:01:00.000Z",
  defaultDatasetId: "dataset-001",
  stats: { runTimeSecs: 60 },
  usage: { ACTOR_COMPUTE_UNITS: 0.25, DATA_TRANSFER_EXTERNAL_GBYTES: 0.01, DATASET_WRITES: 2 },
  usageUsd: { ACTOR_COMPUTE_UNITS: 0.03 },
  usageTotalUsd: 0.04,
};

let testDirectory: string | undefined;

async function createTestDirectory(): Promise<string> {
  const parent = join(process.cwd(), "data/agent-runs");
  await mkdir(parent, { recursive: true });
  return mkdtemp(join(parent, "radar-apify-"));
}

afterEach(async () => {
  if (testDirectory) await rm(testDirectory, { recursive: true, force: true });
  testDirectory = undefined;
});

describe("Apify usage ledger", () => {
  it("TC-037 maps only usage and run metadata, never credentials", () => {
    const record = createApifyUsageRecord(run, 4, "2026-11-10T00:02:00.000Z");
    expect(record).toMatchObject({ provider: "apify", runId: "run-001", itemCount: 4, durationSecs: 60, usageTotalUsd: 0.04 });
    expect(JSON.stringify(record)).not.toContain("token");
    expect(createApifyUsageRecord({ id: "run-minimal", status: "FAILED" }, 0, "2026-11-10T00:02:00.000Z")).toMatchObject({ actorId: "unknown", startedAt: null, finishedAt: null, datasetId: null, durationSecs: null, usageTotalUsd: null });
  });

  it("TC-038 appends, reads, and ignores malformed local ledger entries", async () => {
    testDirectory = await createTestDirectory();
    const filePath = join(testDirectory, "usage.json");
    const first = createApifyUsageRecord(run, 4, "2026-11-10T00:02:00.000Z");
    await appendApifyUsageRecord(first, filePath);
    await appendApifyUsageRecord({ ...first, runId: "run-002", status: "FAILED", usageTotalUsd: null }, filePath);
    expect((await readApifyUsageLedger(filePath)).records.map((record) => record.runId)).toEqual(["run-001", "run-002"]);
  });

  it("TC-039 returns an empty ledger for a missing or malformed file", async () => {
    testDirectory = await createTestDirectory();
    const missing = join(testDirectory, "missing.json");
    expect(await readApifyUsageLedger(missing)).toEqual({ records: [], status: "missing" });
    const malformed = join(testDirectory, "malformed.json");
    await appendApifyUsageRecord(createApifyUsageRecord(run, 1), malformed);
    await (await import("node:fs/promises")).writeFile(malformed, "not-json", "utf8");
    expect(await readApifyUsageLedger(malformed)).toEqual({ records: [], status: "invalid" });
    expect(await getApifyUsageSummary(malformed)).toMatchObject({ runCount: 0, ledgerStatus: "invalid" });
    await writeFile(malformed, "{}", "utf8");
    expect(await getApifyUsageSummary(malformed)).toMatchObject({ runCount: 0, ledgerStatus: "invalid" });
    await writeFile(malformed, "[{}]", "utf8");
    await expect(appendApifyUsageRecord(createApifyUsageRecord(run, 1), malformed)).rejects.toThrow("ilegible");
  });

  it("TC-051 refuses a concurrent append instead of overwriting another writer", async () => {
    testDirectory = await createTestDirectory();
    const filePath = join(testDirectory, "usage.json");
    const lockPath = `${filePath}.lock`;
    await mkdir(lockPath);
    await expect(appendApifyUsageRecord(createApifyUsageRecord(run, 1), filePath)).rejects.toThrow("bloquear");
    await writeFile(join(lockPath, "owner.json"), JSON.stringify({ pid: process.pid, createdAt: Date.now() }), "utf8");
    await expect(appendApifyUsageRecord(createApifyUsageRecord(run, 1), filePath)).rejects.toThrow("bloquear");
    await rm(lockPath, { recursive: true, force: true });
    await expect(appendApifyUsageRecord(createApifyUsageRecord(run, 1), join(testDirectory, `${"a".repeat(300)}.json`))).rejects.toThrow();
  });

  it("TC-076 recovers a stale lock using its recorded timestamp", async () => {
    testDirectory = await createTestDirectory();
    const filePath = join(testDirectory, "usage.json");
    const lockPath = `${filePath}.lock`;
    await mkdir(lockPath);
    await writeFile(join(lockPath, "owner.json"), JSON.stringify({ pid: 1, createdAt: Date.now() - 301_000 }), "utf8");

    await expect(appendApifyUsageRecord(createApifyUsageRecord(run, 1), filePath)).resolves.toBeUndefined();
    expect((await readApifyUsageLedger(filePath)).records).toHaveLength(1);
  });

  it("TC-040 aggregates costs, compute units, transfer, and statuses", () => {
    const success = createApifyUsageRecord(run, 4, "2026-11-10T00:02:00.000Z");
    const failed = createApifyUsageRecord({ ...run, id: "run-002", status: "FAILED", usageTotalUsd: null, usage: { ACTOR_COMPUTE_UNITS: 0.1 }, finishedAt: "2026-11-10T00:03:00.000Z" }, 0, "2026-11-10T00:04:00.000Z");
    const noMetrics = createApifyUsageRecord({ ...run, id: "run-000", usage: null, usageUsd: null, usageTotalUsd: null }, 0, "2026-11-09T00:00:00.000Z");
    expect(summarizeApifyUsage([success, failed, noMetrics])).toMatchObject({ runCount: 3, successfulRuns: 2, failedRuns: 1, knownCostRuns: 1, unknownCostRuns: 2, totalUsd: 0.04, totalComputeUnits: 0.35, totalExternalTransferGbytes: 0.01, totalDatasetWrites: 2, lastRunAt: "2026-11-10T00:04:00.000Z", ledgerStatus: "valid" });
    expect(summarizeApifyUsage([]).runCount).toBe(0);
  });
});
