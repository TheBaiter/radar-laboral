import { lstat, mkdir, realpath, writeFile } from "node:fs/promises";
import { basename, dirname, resolve } from "node:path";
import { createConnectors } from "../src/lib/connectors";
import { appendApifyUsageRecord, getApifyUsageSummary } from "../src/lib/apify/usage";
import { collectJobs } from "../src/lib/jobs/collection";
import { createJobBatch } from "../src/lib/jobs/batch";
import { parseCollectArgs, resolveStagingPath } from "../src/lib/jobs/collection-command";
import { hasSupabaseAdminConfig, persistJobs } from "../src/lib/supabase/admin";
import { logError, logEvent } from "../src/lib/logging";

async function main() {
  const startedAt = Date.now();
  const options = parseCollectArgs(process.argv.slice(2), process.env);
  const outputPath = options.outputPath ? resolveStagingPath(options.outputPath, process.cwd()) : undefined;
  const safeOutputPath = outputPath ? await (async () => {
    await mkdir(dirname(outputPath), { recursive: true });
    const outputParent = await realpath(dirname(outputPath));
    const resolvedOutputPath = resolveStagingPath(resolve(outputParent, basename(outputPath)), process.cwd());
    const existingOutput = await lstat(outputPath).catch(() => undefined);
    if (existingOutput?.isSymbolicLink()) throw new Error("La salida de staging no puede ser un enlace simbólico");
    return resolvedOutputPath;
  })() : undefined;
  const apifyUsage = await getApifyUsageSummary();
  const connectors = createConnectors({
    environment: process.env,
    recordApifyUsage: (record) => appendApifyUsageRecord(record),
    apifyUsage,
    onApifyConfigError: (reason) => logEvent("warn", "collect.apify_disabled", { reason }),
  });
  const result = await collectJobs(connectors, { limit: 25, timeoutMs: 30_000 });
  result.failures.forEach((failure) => logError("collect.connector_failed", failure.reason, { connector: failure.connectorId }));

  if (safeOutputPath) {
    await writeFile(safeOutputPath, `${JSON.stringify(createJobBatch(result.jobs, "agent-input"), null, 2)}\n`, "utf8");
    logEvent("info", "collect.staged_for_agent", { connectors: connectors.length, received: result.received, valid: result.valid, unique: result.jobs.length, invalid: result.invalid, duplicates: result.duplicates, output: options.outputPath, durationMs: Date.now() - startedAt });
    return;
  }

  const completedSources = result.sourceStats.filter((source) => source.complete).map((source) => source.connectorId);
  const persistence = hasSupabaseAdminConfig ? await persistJobs(result.jobs, { completeSources: completedSources }) : { insertedOrUpdated: 0, deactivated: 0, canonicalConflicts: 0 };
  logEvent("info", "collect.completed", { connectors: connectors.length, received: result.received, valid: result.valid, unique: result.jobs.length, invalid: result.invalid, duplicates: result.duplicates, failed: result.failures.length, persisted: persistence.insertedOrUpdated, deactivated: persistence.deactivated, canonicalConflicts: persistence.canonicalConflicts, durationMs: Date.now() - startedAt });
  if (!hasSupabaseAdminConfig) logEvent("warn", "collect.persistence_skipped", { reason: "missing_supabase_service_role_key" });
}

main().catch((error) => { logError("collect.failed", error); process.exitCode = 1; });
