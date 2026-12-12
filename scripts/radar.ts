import { z } from "zod";
import { catalogStatus, reviewMaxAgeDays } from "../src/lib/jobs/catalog-lifecycle";
import { readLocalCatalog } from "../src/lib/jobs/local-store";
import { closeRadarJob, findRadarJob, parseRadarBatch, radarBatchSchema, radarMaxBytes, radarMaxItems, saveRadarBatch } from "../src/lib/jobs/radar-client";
import { readReviewedImportFile } from "./import-reviewed-offers";

const commands = {
  help: "help", schema: "schema", validate: "validate FILE", save: "save FILE",
  refresh: "refresh FILE", list: "list [active|all|needs-review|expired|closed]",
  get: "get ID_OR_URL", stats: "stats", close: "close ID_OR_URL",
};

function print(value: unknown) {
  process.stdout.write(JSON.stringify(value) + "\n");
}

async function main(args: string[]) {
  const [command = "help", argument, ...rest] = args;
  if (rest.length) throw new Error("USAGE");
  if (["help", "schema", "stats"].includes(command) && argument !== undefined) throw new Error("USAGE");
  if (command === "help") { print({ version: 1, commands, maxItems: radarMaxItems, maxBytes: radarMaxBytes, reviewMaxAgeDays, exitCodes: { success: 0, invalidOrFailed: 2, rejectedRowsOrNotFound: 3 } }); return; }
  if (command === "schema") { print(z.toJSONSchema(radarBatchSchema, { unrepresentable: "any" })); return; }
  if (["validate", "save", "refresh"].includes(command)) {
    if (!argument) throw new Error("USAGE");
    const input = await readReviewedImportFile(argument, process.cwd(), radarMaxBytes);
    if (command === "validate") {
      const batch = parseRadarBatch(input);
      print({ version: 1, operation: "validate", valid: true, received: batch.offers.length, written: 0 });
    } else {
      const receipt = await saveRadarBatch(input, command === "save" ? "save" : "refresh");
      print(receipt);
      if (receipt.rejected) process.exitCode = 3;
    }
    return;
  }
  if (command === "close") {
    if (!argument) throw new Error("USAGE");
    const receipt = await closeRadarJob(argument);
    print(receipt);
    if (receipt.outcome === "not-found") process.exitCode = 3;
    return;
  }
  const state = await readLocalCatalog();
  if (command === "get") {
    if (!argument) throw new Error("USAGE");
    const job = findRadarJob(state, argument);
    print({ version: 1, operation: "get", job: job ? { ...job, catalogStatus: catalogStatus(job) } : null });
    if (!job) process.exitCode = 3;
    return;
  }
  if (command === "list" || command === "stats") {
    const filter = argument ?? "active";
    if (!["all", "active", "needs-review", "expired", "closed"].includes(filter)) throw new Error("USAGE");
    const now = new Date();
    const jobs = (state?.jobs ?? []).map((job) => ({ ...job, catalogStatus: catalogStatus(job, now) }));
    if (command === "stats") {
      const counts = { active: 0, "needs-review": 0, expired: 0, closed: 0 };
      jobs.forEach((job) => counts[job.catalogStatus]++);
      print({ version: 1, operation: "stats", total: jobs.length, counts });
    } else {
      const visible = jobs.filter((job) => filter === "all" || job.catalogStatus === filter);
      print({ version: 1, operation: "list", count: visible.length, jobs: visible });
    }
    return;
  }
  throw new Error("USAGE");
}

main(process.argv.slice(2)).catch((error: unknown) => {
  const code = error instanceof z.ZodError ? "INVALID_BATCH" :
    error instanceof Error && ["USAGE", "FUTURE_REVIEW", "STALE_REVIEW", "FUTURE_PUBLICATION", "READBACK_MISMATCH", "IDENTITY_CONFLICT"].includes(error.message)
      ? error.message : "RADAR_FAILED";
  const issues = error instanceof z.ZodError ? error.issues.map((issue) => ({ path: issue.path, code: issue.code })) : undefined;
  process.stderr.write(JSON.stringify({ version: 1, error: { code, issues } }) + "\n");
  process.exitCode = 2;
});
