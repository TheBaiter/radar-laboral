import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import nextEnv from "@next/env";
import { assertAllowedJobUrl, parseJobPostingHtml, readJobPostingHtml } from "../src/lib/connectors/jobposting";
import { createJobBatch } from "../src/lib/jobs/batch";
import { resolveProjectPath } from "../src/lib/jobs/collection-command";
import { logError, logEvent } from "../src/lib/logging";

nextEnv.loadEnvConfig(process.cwd());

/**
 * Manual-only, allowlisted, static HTML extraction.
 * Does not bypass login, CAPTCHA, bot restrictions, or call Apify.
 */
async function main() {
  const args = process.argv.slice(2);
  const [urlArg, outputArg] = args.length === 4 && args[0] === "--url" && args[2] === "--output"
    ? [args[1], args[3]]
    : args.length === 2
      ? args
      : [null, null];
  if (!urlArg || !outputArg) {
    throw new Error("Uso: npm run scrape:jobposting -- --url https://empresa.com/oferta --output data/agent-staging/empresa.json");
  }
  const allowedHosts = (process.env.RADAR_ALLOWED_JOB_HOSTS ?? "").split(",");
  const url = assertAllowedJobUrl(urlArg, allowedHosts);
  const response = await fetch(url, {
    redirect: "manual",
    headers: { Accept: "text/html", "User-Agent": "RadarLaboral/0.1 (private research)" },
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`La fuente respondió HTTP ${response.status}`);
  const mime = response.headers.get("content-type") ?? "";
  if (!mime.toLowerCase().includes("text/html")) throw new Error("La fuente no devolvió HTML");
  const reportedLength = Number(response.headers.get("content-length") ?? 0);
  if (reportedLength > 1_000_000) throw new Error("HTML demasiado grande");
  const html = await readJobPostingHtml(response);
  const jobs = parseJobPostingHtml(html, url.toString());
  if (!jobs.length) throw new Error("No se encontró un JobPosting estructurado válido");
  const output = resolveProjectPath(outputArg, process.cwd());
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, `${JSON.stringify(createJobBatch(jobs, "collected"), null, 2)}\n`, "utf8");
  logEvent("info", "scrape.jobposting.staged", { host: url.hostname, jobs: jobs.length, output: outputArg });
}

main().catch((error) => { logError("scrape.jobposting.failed", error); process.exitCode = 1; });
