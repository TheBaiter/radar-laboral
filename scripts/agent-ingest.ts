import { readFile } from "node:fs/promises";
import { jobBatchSchema, assertAgentProcessed, assertReviewedJobs, prepareJobBatch } from "../src/lib/jobs/batch";
import { hasSupabaseAdminConfig, persistJobs } from "../src/lib/supabase/admin";
import { resolveProjectPath } from "../src/lib/jobs/collection-command";
import { logError, logEvent } from "../src/lib/logging";

/**
 * Only a validated, explicitly agent-reviewed batch may enter real persistence.
 * The tracked demo fixture is never overwritten with private job observations.
 */
async function main() {
  const inputPath = process.argv[2];
  if (!inputPath) throw new Error("Uso: npm run agent:ingest -- ruta/al/lote-procesado.json");

  const sourcePath = resolveProjectPath(inputPath, process.cwd());
  const raw: unknown = JSON.parse(await readFile(sourcePath, "utf8"));
  const envelope = jobBatchSchema.safeParse(raw);
  if (!envelope.success) {
    throw new Error("Lote de agente inválido: se requiere un sobre versionado explícito");
  }
  assertAgentProcessed(envelope.data.mode);
  if (!hasSupabaseAdminConfig) {
    throw new Error("Supabase no está configurado: la ingesta real no puede guardarse como demo");
  }

  const prepared = prepareJobBatch(envelope.data);
  assertReviewedJobs(prepared.jobs);
  const persistence = await persistJobs(prepared.jobs);
  logEvent("info", "agent.ingest.completed", {
    batchMode: prepared.mode,
    received: prepared.received,
    valid: prepared.valid,
    discarded: prepared.discarded,
    duplicates: prepared.duplicates,
    persisted: persistence.insertedOrUpdated,
    dataOrigin: "supabase",
  });
}

main().catch((error) => { logError("agent.ingest.failed", error); process.exitCode = 1; });
