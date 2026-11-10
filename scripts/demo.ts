import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { demoDatasetSchema, prepareJobBatch } from "../src/lib/jobs/demo";
import { assertAgentProcessed } from "../src/lib/jobs/batch";
import { resolveProjectPath } from "../src/lib/jobs/collection-command";
import { dedupeJobs } from "../src/lib/jobs/normalize";
import { logError, logEvent } from "../src/lib/logging";

const demoPath = resolve(process.cwd(), "data/demo/jobs.json");

async function readJson(path: string): Promise<unknown> {
  return JSON.parse(await readFile(path, "utf8")) as unknown;
}

async function validateDemo() {
  const parsed = demoDatasetSchema.safeParse(await readJson(demoPath));
  if (!parsed.success) {
    logError("demo.dataset_invalid", parsed.error, { path: "data/demo/jobs.json" });
    process.exitCode = 1;
    return;
  }
  const uniqueJobs = dedupeJobs(parsed.data.jobs);
  if (uniqueJobs.length !== parsed.data.jobs.length) {
    logError("demo.snapshot_duplicates", new Error("El snapshot demo contiene ofertas duplicadas"), { path: "data/demo/jobs.json", jobs: parsed.data.jobs.length, uniqueJobs: uniqueJobs.length });
    process.exitCode = 1;
    return;
  }
  const sources = new Set(parsed.data.jobs.map((job) => job.sourceLabel));
  logEvent("info", "demo.snapshot_validated", { mode: parsed.data.mode, generatedAt: parsed.data.generatedAt, jobs: parsed.data.jobs.length, sources: [...sources] });
}

async function ingestDemo(inputPath: string | undefined) {
  if (!inputPath) throw new Error("Uso: npm run demo:ingest -- ruta/al/lote-procesado.json");
  const prepared = prepareJobBatch(await readJson(resolveProjectPath(inputPath, process.cwd())));
  assertAgentProcessed(prepared.mode);
  const output = { version: 1, mode: "demo" as const, generatedAt: new Date().toISOString(), jobs: prepared.jobs.map((job) => ({ ...job, isFixture: true })) };
  await writeFile(demoPath, `${JSON.stringify(output, null, 2)}\n`, "utf8");
  logEvent("info", "demo.snapshot_ingested", { mode: output.mode, batchMode: prepared.mode, received: prepared.received, valid: prepared.valid, discarded: prepared.discarded, duplicates: prepared.duplicates, output: "data/demo/jobs.json" });
}

const [command, inputPath] = process.argv.slice(2);

async function main() {
  if (command === "validate") await validateDemo();
  else if (command === "ingest") await ingestDemo(inputPath);
  else throw new Error("Comando inválido. Usá validate o ingest.");
}

main().catch((error) => { logError("demo.failed", error, { command }); process.exitCode = 1; });
