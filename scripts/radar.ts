import nextEnv from "@next/env";
import { parseArgs } from "node:util";
import { countJobsBySource, matchesJobQuery, sortJobs } from "../src/lib/jobs/query";
import { z } from "zod";
import { catalogEntry, reviewMaxAgeDays } from "../src/lib/jobs/catalog-lifecycle";
import { readLocalCatalog } from "../src/lib/jobs/local-store";
import { closeRadarJob, findRadarJob, parseRadarBatch, radarBatchSchema, radarMaxBytes, radarMaxItems, saveRadarBatch } from "../src/lib/jobs/radar-client";
import { readReviewedImportFile, StagingError } from "./import-reviewed-offers";
import { applyCleanup, previewCleanup } from "../src/lib/jobs/catalog-cleanup";

const filters = "[--tag TAG] [--date saved|verified] [--from YYYY-MM-DD] [--to YYYY-MM-DD]";
const commands = {
  help: "help [COMMAND]", schema: "schema", validate: "validate FILE", save: "save FILE",
  refresh: "refresh FILE", list: "list [active|all|needs-review|expired|closed] " + filters,
  get: "get ID_OR_URL", stats: "stats " + filters, close: "close ID_OR_URL",
  cleanup: "cleanup preview YYYY-MM-DD | cleanup apply YYYY-MM-DD TOKEN",
  sources: "sources [tags | --tag TAG (repeatable) --kind source|candidate|employer|ats --category CATEGORY --country COUNTRY --id KIND:ID --limit N --offset N]",
};

const guidance: Record<keyof typeof commands, string> = {
  help: "Run npm run --silent radar -- help COMMAND for one command.",
  schema: "Inspect all fields. Use public HTTPS offer URLs without credentials.",
  validate: "Check format and observation dates without writing or checking catalog duplicates.",
  save: "Insert selected new URLs only. Check each receipt row even on exit 3.",
  refresh: "Update existing URLs only after a newer verified observation.",
  list: "Defaults to active. Use list all to include the archive. Exact tag, inclusive UTC days, first saved by default.",
  get: "Read back a saved or archived offer by ID or URL.",
  stats: "Count matching offers by status and active offers by source, tag and location. Inclusive UTC days, first saved by default.",
  close: "Mark closed only with confirmed evidence. Age alone is insufficient.",
  sources: "Read public source knowledge only. Repeat --tag for AND; use tags to discover labels; default 25, max 100. --id returns full record. Country is directory coverage, not hiring eligibility. See Agent/data/sources/INDEX.md.",
  cleanup: "Preview non-active records first saved before the UTC cutoff. Apply only after explicit user approval of that preview. Protected records are excluded; removal is permanent, so back up the catalog first.",
};
const fileHint = "Use a .json file inside data/agent-staging/ (max " + radarMaxBytes + " bytes).";
const stagingHints: Record<StagingError["reason"], string> = {
  INVALID_PATH: fileHint,
  NOT_FOUND: "Check the file name and path under data/agent-staging/.",
  NOT_FILE: "Choose a regular .json file inside data/agent-staging/.",
  TOO_LARGE: "Split the batch into smaller files. " + fileHint,
  INVALID_JSON: "Check JSON syntax and use UTF-8 without a byte order mark.",
  UNREADABLE: "Check staging file access and permissions.",
};

function isCommand(value: string): value is keyof typeof commands {
  return Object.hasOwn(commands, value);
}

/** Keep the quick start usable without a server or an existing catalog. */
function showHelp(topic?: string) {
  if (topic !== undefined) {
    if (!isCommand(topic)) throw new Error("USAGE");
    print({ version: 1, usage: commands[topic], description: guidance[topic],
      file: commands[topic].includes("FILE") ? fileHint : undefined });
    return;
  }
  print({
    version: 1, commands, maxItems: radarMaxItems, maxBytes: radarMaxBytes, reviewMaxAgeDays,
    exitCodes: { success: 0, invalidOrFailed: 2, rejectedRowsOrNotFound: 3 },
    operator: ".agents/skills/radar-laboral/SKILL.md",
    file: fileHint,
    sourceDirectory: "Agent/data/sources/INDEX.md",
    workflow: "sources -> stats -> validate FILE -> save FILE (new) or refresh FILE (newer review) -> get ID_OR_URL",
    receipt: "Exit 3 can include saved rows. Inspect rows before retrying.",
    exampleOnly: "Validate this synthetic example only. Use actual observation times for real offers.",
    example: { version: 1, kind: "radar-offers", reviewedAt: new Date().toISOString(),
      offers: [{ url: "https://example.com/jobs/123", title: "Example position", company: "Example Company" }] },
  });
}

function print(value: unknown) {
  process.stdout.write(JSON.stringify(value) + "\n");
}

/** Parse read-only options before catalog access. Missing legacy dates never match a date range. */
function catalogFilter(args: string[], list: boolean) {
  try {
    const { values, positionals, tokens } = parseArgs({ args, allowPositionals: list, options: {
      tag: { type: "string" }, date: { type: "string" }, from: { type: "string" }, to: { type: "string" },
    }, tokens: true });
    if (tokens.filter(token => token.kind === "option").length !== Object.keys(values).length) throw new Error();
    const status = positionals[0] ?? (list ? "active" : "all");
    if (positionals.length > 1 || !["all", "active", "needs-review", "expired", "closed"].includes(status)) throw new Error();
    const tag = values.tag?.trim();
    if (values.tag !== undefined && !tag) throw new Error();
    const { from, to, date = "saved" } = values;
    if (!["saved", "verified"].includes(date) || (values.date && !from && !to)) throw new Error();
    if (from !== undefined) z.iso.date().parse(from);
    if (to !== undefined) z.iso.date().parse(to);
    if (from && to && from > to) throw new Error();
    return (job: ReturnType<typeof catalogEntry>) => {
      if (status !== "all" && job.catalogStatus !== status) return false;
      if (tag && !matchesJobQuery(job, { tag })) return false;
      if (!from && !to) return true;
      const day = (date === "saved" ? job.lifecycle?.firstSavedAt : job.lifecycle?.lastVerifiedAt)?.slice(0, 10);
      return !!day && (!from || day >= from) && (!to || day <= to);
    };
  } catch {
    throw new Error("USAGE");
  }
}

/** Count an offer once per distinct label, most frequent first. */
function countLabels(groups: string[][]) {
  const counts = new Map<string, number>();
  for (const group of groups) {
    for (const label of new Set(group)) counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return Array.from(counts, ([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

/** Query public references without loading the private catalog or making web requests. */
async function sources(args: string[]) {
  const { readSourceDirectory } = await import("../src/lib/jobs/source-directory-data");
  const { queryDirectory, directoryTags } = await import("../src/lib/jobs/source-directory.mjs");
  if (args.length === 1 && args[0] === "tags") {
    print({ version: 1, operation: "source-tags", tags: directoryTags(readSourceDirectory()) });
    return;
  }
  let parsed;
  try {
    parsed = parseArgs({ args, options: {
      tag: { type: "string", multiple: true }, kind: { type: "string" }, category: { type: "string" },
      country: { type: "string" }, id: { type: "string" }, limit: { type: "string" }, offset: { type: "string" },
    }, tokens: true });
  } catch { throw new Error("USAGE"); }
  const { values, tokens } = parsed;
  const once = tokens.filter(token => token.kind === "option" && token.name !== "tag");
  if (new Set(once.map(token => token.name)).size !== once.length) throw new Error("USAGE");
  const { tag: tags, kind, category, country, id, limit, offset } = values;
  if ([...(tags ?? []), kind, category, country, id].some(value => value !== undefined && !value.trim())) throw new Error("USAGE");
  if (kind && !["source", "candidate", "employer", "ats"].includes(kind)) throw new Error("USAGE");
  if (id && (!/^(source|candidate|employer|ats):[a-z0-9-]+$/.test(id) || tags || kind || category || country || limit || offset)) throw new Error("USAGE");
  const bounded = (value: string | undefined, fallback: number, min: number, max: number) => {
    if (value === undefined) return fallback;
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < min || Number(value) > max) throw new Error("USAGE");
    return Number(value);
  };
  const result = queryDirectory(readSourceDirectory(), { tags, kind, category, country, id,
    limit: bounded(limit, 25, 1, 100), offset: bounded(offset, 0, 0, Number.MAX_SAFE_INTEGER) });
  print(result);
  if (id && result.count === 0) process.exitCode = 3;
}

async function main(args: string[]) {
  nextEnv.loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production", { info() {}, error() {} });
  const [command = "help", argument, ...rest] = args;
  if (!isCommand(command)) throw new Error("USAGE");
  if (command === "sources") return sources(args.slice(1));
  const filter = command === "list" || command === "stats" ? catalogFilter(args.slice(1), command === "list") : undefined;
  if (!filter && command !== "cleanup" && rest.length) throw new Error("USAGE");
  if (command === "help") return showHelp(argument);
  if (command === "schema" && argument !== undefined) throw new Error("USAGE");
  if (["get", "close", "validate", "save", "refresh"].includes(command) && !argument) throw new Error("USAGE");
  if (process.env.RADAR_DATA_MODE === "demo" && !["schema", "validate"].includes(command)) throw new Error("DEMO_MODE");
  if (command === "schema") { print(z.toJSONSchema(radarBatchSchema, { unrepresentable: "any" })); return; }
  if (["validate", "save", "refresh"].includes(command)) {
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
  if (command === "cleanup") {
    if (process.env.RADAR_DATA_MODE === "supabase") throw new Error("LEGACY_MODE");
    if (argument === "preview" && rest.length === 1) { print(await previewCleanup(rest[0])); return; }
    if (argument === "apply" && rest.length === 2) { print(await applyCleanup(rest[0], rest[1])); return; }
    throw new Error("USAGE");
  }
  if (command === "close") {
    const receipt = await closeRadarJob(argument);
    print(receipt);
    if (receipt.outcome === "not-found") process.exitCode = 3;
    return;
  }
  const state = await readLocalCatalog();
  if (command === "get") {
    const job = findRadarJob(state, argument);
    print({ version: 1, operation: "get", job: job ? catalogEntry(job, new Date()) : null });
    if (!job) process.exitCode = 3;
    return;
  }
  if (filter) {
    const now = new Date();
    const jobs = (state?.jobs ?? []).map((job) => catalogEntry(job, now)).filter(filter);
    if (command === "stats") {
      const counts = { active: 0, "needs-review": 0, expired: 0, closed: 0 };
      jobs.forEach((job) => counts[job.catalogStatus]++);
      const active = jobs.filter(job => job.catalogStatus === "active");
      print({ version: 1, operation: "stats", total: jobs.length, counts,
        removedTotal: state?.removedOffers?.length ?? 0, newActive: active.filter(job => job.isNew).length, activeBySource: countJobsBySource(active),
        activeByTag: countLabels(active.map(job => job.tags)), activeByLocation: countLabels(active.map(job => [job.location])) });
    } else {
      print({ version: 1, operation: "list", count: jobs.length, jobs: sortJobs(jobs, "recent") });
    }
    return;
  }
  throw new Error("USAGE");
}

main(process.argv.slice(2)).catch((error: unknown) => {
  const code = error instanceof z.ZodError ? "INVALID_BATCH" :
    error instanceof Error && ["CLEANUP_CHANGED", "LEGACY_MODE", "INVALID_CATALOG_LOCK", "CATALOG_BUSY", "INVALID_CATALOG_PATH", "CATALOG_ENV_CONFLICT", "DEMO_MODE", "USAGE", "FUTURE_REVIEW", "STALE_REVIEW", "FUTURE_PUBLICATION", "READBACK_MISMATCH", "IDENTITY_CONFLICT"].includes(error.message)
      ? error.message : "RADAR_FAILED";
  const issues = error instanceof z.ZodError ? error.issues.map((issue) => ({ path: issue.path, code: issue.code })) : undefined;
  const command = process.argv[2];
  const usage = code === "USAGE" ? commands[isCommand(command) ? command : "help"] : undefined;
  const reason = error instanceof StagingError ? error.reason : undefined;
  const hint = reason ? stagingHints[reason] : code === "INVALID_BATCH" ? "Check help and schema for the expected fields." :
    code === "INVALID_CATALOG_LOCK" ? "Check for a legacy lock file or link. Stop other writers before manual recovery." :
    code === "CATALOG_BUSY" ? "Wait for the local writer and check the catalog before retrying." :
    code === "CLEANUP_CHANGED" ? "The preview changed. Run cleanup preview again and obtain approval for the new rows." :
    code === "STALE_REVIEW" ? "Verify the offer again before updating reviewedAt." :
    code === "USAGE" ? guidance.help : undefined;
  process.stderr.write(JSON.stringify({ version: 1, error: { code, issues, usage, reason, hint } }) + "\n");
  process.exitCode = 2;
});
