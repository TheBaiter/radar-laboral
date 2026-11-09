import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { z } from "zod";
import { dedupeJobs } from "../src/lib/jobs/normalize";
import { demoDatasetSchema, demoJobInputSchema, type DemoJobInput } from "../src/lib/jobs/demo";
import { jobSchema, type Job } from "../src/lib/jobs/types";
import { logError, logEvent } from "../src/lib/logging";

const demoPath = resolve(process.cwd(), "data/demo/jobs.json");
const inputEnvelopeSchema = z.object({ jobs: z.array(z.unknown()).min(1) });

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
  const sources = new Set(parsed.data.jobs.map((job) => job.sourceLabel));
  logEvent("info", "demo.snapshot_validated", { mode: parsed.data.mode, generatedAt: parsed.data.generatedAt, jobs: parsed.data.jobs.length, sources: [...sources] });
}

async function ingestDemo(inputPath: string | undefined) {
  if (!inputPath) throw new Error("Uso: npm run demo:ingest -- ruta/al/lote-procesado.json");
  const parsedInput = inputEnvelopeSchema.safeParse(await readJson(resolve(process.cwd(), inputPath)));
  if (!parsedInput.success) throw new Error(`Lote procesado inválido: ${parsedInput.error.message}`);

  const validatedJobs = parsedInput.data.jobs.flatMap((candidate) => {
    const parsed = demoJobInputSchema.safeParse(candidate);
    return parsed.success ? [parsed.data] : [];
  });
  const jobs = validatedJobs.map((job: DemoJobInput, index): Job => jobSchema.parse({ ...job, id: job.id ?? `${job.source}:${job.externalId || index}`, isFixture: true }));
  const unique = dedupeJobs(jobs);
  const output = { version: 1, mode: "demo" as const, generatedAt: new Date().toISOString(), jobs: unique };
  await writeFile(demoPath, `${JSON.stringify(output, null, 2)}\n`, "utf8");
  logEvent("info", "demo.snapshot_ingested", { mode: output.mode, received: parsedInput.data.jobs.length, valid: jobs.length, discarded: parsedInput.data.jobs.length - jobs.length, duplicates: jobs.length - unique.length, output: "data/demo/jobs.json" });
}

const [command, inputPath] = process.argv.slice(2);

async function main() {
  if (command === "validate") await validateDemo();
  else if (command === "ingest") await ingestDemo(inputPath);
  else throw new Error("Comando inválido. Usá validate o ingest.");
}

main().catch((error) => { logError("demo.failed", error, { command }); process.exitCode = 1; });
