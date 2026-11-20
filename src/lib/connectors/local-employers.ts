import { createHash } from "node:crypto";
import { assertAllowedJobUrl, parseJobPostingHtml, readJobPostingHtml } from "./jobposting";
import type { JobConnector, NormalizedJob } from "./contracts";
import { resolveLocalEmployerSources, type LocalEmployerSource } from "../jobs/local-employer-sources";

const localSourceId = "local-web" as const;

function matches(value: string, terms: readonly string[]): boolean {
  const normalized = value.toLocaleLowerCase();
  return terms.every((term) => normalized.includes(term.toLocaleLowerCase()));
}

function filterLocalJobs(jobs: NormalizedJob[], context: Parameters<NonNullable<JobConnector["fetchJobs"]>>[0] = {}): NormalizedJob[] {
  const query = context.query?.trim() ? [context.query.trim()] : [];
  const keywords = context.keywords ?? [];
  const locations = context.locations ?? [];
  const workModes = context.workModes ?? [];
  return jobs.filter((job) => {
    const searchable = [job.title, job.company, job.description, ...job.tags].join(" ");
    return (query.length === 0 || matches(searchable, query)) &&
      (keywords.length === 0 || matches(searchable, keywords)) &&
      (locations.length === 0 || locations.some((location) => job.location.toLocaleLowerCase().includes(location.toLocaleLowerCase()))) &&
      (workModes.length === 0 || workModes.includes(job.workMode));
  });
}

async function readOfficialPage(source: LocalEmployerSource, pageUrl: string, signal?: AbortSignal): Promise<NormalizedJob[]> {
  const url = assertAllowedJobUrl(pageUrl, [new URL(source.officialUrl).hostname]);
  const response = await fetch(url, {
    redirect: "manual",
    headers: { Accept: "text/html", "User-Agent": "RadarLaboral/0.1 (private research)" },
    signal,
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`La fuente local respondió HTTP ${response.status}`);
  const mime = response.headers.get("content-type") ?? "";
  if (!mime.toLowerCase().includes("text/html")) throw new Error("La fuente local no devolvió HTML");
  const reportedLength = Number(response.headers.get("content-length") ?? 0);
  if (reportedLength > 1_000_000) throw new Error("HTML local demasiado grande");
  return parseJobPostingHtml(await readJobPostingHtml(response), url.toString());
}

function isOfficialJobUrl(source: LocalEmployerSource, job: NormalizedJob): boolean {
  return new URL(job.url).hostname === new URL(source.officialUrl).hostname;
}

function createLocalEmployerConnector(source: LocalEmployerSource): JobConnector {
  return {
    id: `${localSourceId}:${source.id}`,
    sourceId: localSourceId,
    transport: "authorized-scraping",
    provider: "native",
    label: source.name,
    endpoint: source.officialUrl,
    capabilities: ["HTTPS", "schema.org/JobPosting", "sitio oficial", source.locality],
    filterSupport: {
      keywords: () => "exact",
      locations: () => "exact",
      workModes: () => "exact",
    },
    fetchJobs: async (context = {}) => {
      const scanned = (await Promise.all(source.scanUrls.map((url) => readOfficialPage(source, url, context.signal)))).flat()
        .filter((job) => isOfficialJobUrl(source, job));
      const attributed = scanned.map((job) => ({
        ...job,
        source: localSourceId,
        sourceLabel: `${source.name} (sitio oficial)`,
        externalId: `${source.id}:${createHash("sha256").update(job.url).digest("hex")}`,
      }));
      return filterLocalJobs(attributed, context).slice(0, context.limit ?? attributed.length);
    },
  };
}

/** Creates one isolated connector per curated local employer so failures remain attributable. */
export function createLocalEmployerConnectors(ids?: readonly string[]): JobConnector[] {
  if (ids === undefined) return [];
  return resolveLocalEmployerSources(ids).map(createLocalEmployerConnector);
}
