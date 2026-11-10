import { readFile } from "node:fs/promises";
import { prepareJobBatch } from "../src/lib/jobs/batch";
import { hasSupabaseAdminConfig, persistJobs } from "../src/lib/supabase/admin";
import { resolveProjectPath } from "../src/lib/jobs/collection-command";
import { logError, logEvent } from "../src/lib/logging";

/**
 * Legacy compatibility importer for old local batch files.
 * It validates catalog fields only; it never reads a CV or evaluates a person.
 */
async function main() {
  const inputPath = process.argv[2];
  if (!inputPath) throw new Error("Uso: npm run legacy:ingest -- ruta/al/lote.json");
  if (!hasSupabaseAdminConfig) throw new Error("Supabase no está configurado: la ingesta real no puede guardarse");
  const raw: unknown = JSON.parse(await readFile(resolveProjectPath(inputPath, process.cwd()), "utf8"));
  const prepared = prepareJobBatch(raw);
  const persistence = await persistJobs(prepared.jobs);
  logEvent("info", "legacy.catalog_ingest.completed", {
    batchMode: prepared.mode,
    received: prepared.received,
    valid: prepared.valid,
    discarded: prepared.discarded,
    duplicates: prepared.duplicates,
    persisted: persistence.insertedOrUpdated,
    dataOrigin: "supabase",
  });
}

main().catch((error) => { logError("legacy.catalog_ingest.failed", error); process.exitCode = 1; });
