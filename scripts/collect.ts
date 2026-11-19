import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { createJobBatch } from "../src/lib/jobs/batch";
import { collectOptionsToSearchCriteria, parseCollectArgs, resolveProjectPath } from "../src/lib/jobs/collection-command";
import { executeCollection } from "../src/lib/jobs/collection-service";
import { hasSupabaseAdminConfig, persistJobs, recordSourceRuns } from "../src/lib/supabase/admin";
import { logError, logEvent } from "../src/lib/logging";

async function main(): Promise<number> {
  const startedAt = Date.now();
  const startedAtIso = new Date(startedAt).toISOString();
  const options = parseCollectArgs(process.argv.slice(2), process.env);
  const criteria = collectOptionsToSearchCriteria(options);
  const execution = await executeCollection(criteria, {
    environment: process.env,
    onApifyConfigError: (reason) => logEvent("warn", "collect.apify_disabled", { reason }),
    timeoutMs: 30_000,
  });
  const { connectors, result } = execution;
  const canPersist = hasSupabaseAdminConfig && process.env.RADAR_DATA_MODE === "supabase";
  if (execution.state === "blocked") {
    logEvent("error", "collect.blocked", {
      skippedSources: execution.skippedSources,
      unavailableMethods: execution.unavailableMethods,
      reason: "No hay un conector habilitado para la configuracion solicitada",
    });
    process.exitCode = 2;
    return 2;
  }
  result.failures.forEach((failure) => logError("collect.connector_failed", failure.reason, { connector: failure.connectorId }));
  if (execution.skippedSources.length > 0 || execution.unavailableMethods.length > 0 || execution.unsupportedFilters.length > 0) {
    logEvent("warn", "collect.criteria_partially_applied", {
      skippedSources: execution.skippedSources,
      unavailableMethods: execution.unavailableMethods,
      unsupportedFilters: execution.unsupportedFilters,
    });
  }

  if (options.outputPath) {
    const outputPath = resolveProjectPath(options.outputPath, process.cwd());
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, `${JSON.stringify(createJobBatch(result.jobs, "collected"), null, 2)}\n`, "utf8");
    if (canPersist) await recordSourceRuns(connectors, result, startedAtIso, criteria, execution);
    logEvent("info", "collect.staged", { connectors: connectors.length, received: result.received, valid: result.valid, unique: result.jobs.length, invalid: result.invalid, duplicates: result.duplicates, output: options.outputPath, criteria, durationMs: Date.now() - startedAt });
    return 0;
  }

  const persistence = canPersist ? await persistJobs(result.jobs) : { insertedOrUpdated: 0 };
  if (canPersist) await recordSourceRuns(connectors, result, startedAtIso, criteria, execution);
  logEvent("info", "collect.completed", { connectors: connectors.length, received: result.received, valid: result.valid, unique: result.jobs.length, invalid: result.invalid, duplicates: result.duplicates, failed: result.failures.length, persisted: persistence.insertedOrUpdated, criteria, durationMs: Date.now() - startedAt });
  if (!canPersist) logEvent("warn", "collect.persistence_skipped", { reason: "supabase_mode_or_admin_credentials_missing" });
  return 0;
}

main().then((exitCode) => { if (exitCode !== 0) process.exit(exitCode); }).catch((error) => { logError("collect.failed", error); process.exit(1); });
