import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { createConnectors } from "../src/lib/connectors";
import { collectJobs } from "../src/lib/jobs/collection";
import { createJobBatch } from "../src/lib/jobs/batch";
import { parseCollectArgs, resolveProjectPath } from "../src/lib/jobs/collection-command";
import { hasSupabaseAdminConfig, persistJobs, recordSourceRuns } from "../src/lib/supabase/admin";
import { logError, logEvent } from "../src/lib/logging";

async function main() {
  const startedAt = Date.now();
  const startedAtIso = new Date(startedAt).toISOString();
  const options = parseCollectArgs(process.argv.slice(2), process.env);
  const query = options.query;
  const connectors = createConnectors({
    environment: process.env,
    onApifyConfigError: (reason) => logEvent("warn", "collect.apify_disabled", { reason }),
  });
  const result = await collectJobs(connectors, { limit: options.limit ?? 25, ...(query ? { query } : {}), timeoutMs: 30_000 });
  result.failures.forEach((failure) => logError("collect.connector_failed", failure.reason, { connector: failure.connectorId }));

  if (options.outputPath) {
    const outputPath = resolveProjectPath(options.outputPath, process.cwd());
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, `${JSON.stringify(createJobBatch(result.jobs, "collected"), null, 2)}\n`, "utf8");
    if (hasSupabaseAdminConfig) await recordSourceRuns(connectors, result, startedAtIso, query ?? null);
    logEvent("info", "collect.staged", { connectors: connectors.length, received: result.received, valid: result.valid, unique: result.jobs.length, invalid: result.invalid, duplicates: result.duplicates, output: options.outputPath, query: query ?? "", durationMs: Date.now() - startedAt });
    return;
  }

  const persistence = hasSupabaseAdminConfig ? await persistJobs(result.jobs) : { insertedOrUpdated: 0 };
  if (hasSupabaseAdminConfig) await recordSourceRuns(connectors, result, startedAtIso, query ?? null);
  logEvent("info", "collect.completed", { connectors: connectors.length, received: result.received, valid: result.valid, unique: result.jobs.length, invalid: result.invalid, duplicates: result.duplicates, failed: result.failures.length, persisted: persistence.insertedOrUpdated, query: query ?? "", durationMs: Date.now() - startedAt });
  if (!hasSupabaseAdminConfig) logEvent("warn", "collect.persistence_skipped", { reason: "missing_supabase_service_role_key" });
}

main().catch((error) => { logError("collect.failed", error); process.exitCode = 1; });
