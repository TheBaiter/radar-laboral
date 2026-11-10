import { readFile, realpath, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { assertAgentProcessed, prepareJobBatch } from "../src/lib/jobs/batch";
import { hasSupabaseAdminConfig, persistJobs } from "../src/lib/supabase/admin";
import { resolveStagingPath } from "../src/lib/jobs/collection-command";
import { logError, logEvent } from "../src/lib/logging";

const demoPath = resolve(process.cwd(), "data/demo/jobs.json");

/**
 * Ingests only an agent-processed batch. Validation and deduplication stay in
 * the shared jobs module; this command owns persistence and demo projection.
 */
async function main() {
  const inputPath = process.argv[2];
  if (!inputPath) throw new Error("Uso: npm run agent:ingest -- ruta/al/lote-procesado.json");

  const sourcePath = resolveStagingPath(await realpath(resolveStagingPath(inputPath, process.cwd())), process.cwd());
  const prepared = prepareJobBatch(JSON.parse(await readFile(sourcePath, "utf8")) as unknown, { allowLegacy: false });
  assertAgentProcessed(prepared.mode);

  const persistence = hasSupabaseAdminConfig ? await persistJobs(prepared.jobs) : { insertedOrUpdated: 0, deactivated: 0, canonicalConflicts: 0 };
  const output = { version: 1, mode: "demo" as const, generatedAt: new Date().toISOString(), jobs: prepared.jobs };
  await writeFile(demoPath, `${JSON.stringify(output, null, 2)}\n`, "utf8");

  logEvent("info", "agent.ingest.completed", { batchMode: prepared.mode, received: prepared.received, valid: prepared.valid, discarded: prepared.discarded, duplicates: prepared.duplicates, persisted: persistence.insertedOrUpdated, deactivated: persistence.deactivated, canonicalConflicts: persistence.canonicalConflicts, dataOrigin: hasSupabaseAdminConfig ? "supabase_and_demo_projection" : "demo", output: "data/demo/jobs.json" });
  if (!hasSupabaseAdminConfig) logEvent("warn", "agent.ingest.persistence_skipped", { reason: "missing_supabase_service_role_key", dataOrigin: "demo" });
}

main().catch((error) => { logError("agent.ingest.failed", error); process.exitCode = 1; });
