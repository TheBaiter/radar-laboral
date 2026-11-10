import { isIP } from "node:net";
import { createNormalizedJob, asWorkMode, type NormalizedJob } from "./contracts";
import { canonicalizeUrl } from "@/lib/jobs/normalize";

type RecordValue = Record<string, unknown>;

function asObject(value: unknown): RecordValue | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as RecordValue : null;
}
function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}
function jobNodes(value: unknown): RecordValue[] {
  if (Array.isArray(value)) return value.flatMap(jobNodes);
  const obj = asObject(value);
  if (!obj) return [];
  const graph = "@graph" in obj ? jobNodes(obj["@graph"]) : [];
  const type = obj["@type"];
  const types = Array.isArray(type) ? type : [type];
  return [...graph, ...(types.some((part) => typeof part === "string" && /(?:^|\/)JobPosting$/i.test(part)) ? [obj] : [])];
}
function countryOrLocation(value: unknown): string {
  const obj = asObject(Array.isArray(value) ? value[0] : value);
  const address = asObject(obj?.address);
  const location = [address?.addressLocality, address?.addressRegion, address?.addressCountry]
    .flatMap((part) => text(part) ? [text(part)!] : []);
  return location.join(", ") || "No informado";
}
function applicantLocation(value: unknown): string | null {
  const entry = asObject(Array.isArray(value) ? value[0] : value);
  return text(entry?.name) ?? null;
}
function salary(value: unknown): string | null {
  const obj = asObject(value);
  const amount = asObject(obj?.value);
  const min = typeof amount?.minValue === "number" ? amount.minValue : null;
  const max = typeof amount?.maxValue === "number" ? amount.maxValue : null;
  const exact = typeof amount?.value === "number" ? amount.value : null;
  const found = [min, max].filter((n): n is number => n !== null);
  if (found.length === 0 && exact === null) return null;
  return `${text(obj?.currency) ?? "Moneda no informada"} ${found.length ? found.join(" - ") : exact} / ${text(amount?.unitText) ?? "periodo no informado"}`;
}
function validHttpUrl(value: unknown, fallback: string): string | null {
  const v = text(value) ?? fallback;
  try {
    const url = new URL(v);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch { return null; }
}

/** Parses only explicit schema.org/JobPosting scripts; not a general-purpose scraper. */
export function parseJobPostingHtml(html: string, pageUrl: string): NormalizedJob[] {
  const page = validHttpUrl(pageUrl, pageUrl);
  if (!page) return [];
  const matches = html.matchAll(/<script\b(?=[^>]*\btype\s*=\s*["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script\s*>/gi);
  const result: NormalizedJob[] = [];
  const observed = new Set<string>();
  for (const match of matches) {
    let json: unknown;
    try { json = JSON.parse(match[1]); } catch { continue; }
    for (const item of jobNodes(json)) {
      const title = text(item.title);
      const organization = asObject(item.hiringOrganization);
      const company = text(organization?.name);
      const url = validHttpUrl(item.url, page);
      if (!title || !company || !url) continue;
      const canonical = canonicalizeUrl(url);
      if (observed.has(canonical)) continue;
      observed.add(canonical);
      const rawDate = text(item.datePosted);
      const date = rawDate && !Number.isNaN(Date.parse(rawDate))
        ? new Date(rawDate).toISOString() : "1970-01-01T00:00:00.000Z";
      const remote = item.jobLocationType === "TELECOMMUTE";
      const place = applicantLocation(item.applicantLocationRequirements) ??
        countryOrLocation(item.jobLocation);
      const skills = Array.isArray(item.skills) ? item.skills.filter((entry): entry is string => typeof entry === "string")
        : text(item.skills) ? [text(item.skills)!] : [];
      try {
        result.push(createNormalizedJob({
          externalId: canonical,
          source: `web:${new URL(page).hostname}`,
          sourceLabel: new URL(page).hostname,
          title, company, location: place,
          workMode: remote ? "Remoto" : asWorkMode(text(item.jobLocationType)),
          salary: salary(item.baseSalary),
          postedAt: date, url,
          description: text(item.description) ?? "",
          tags: skills,
        }));
      } catch { /* One malformed structured job should not abort other scripts. */ }
    }
  }
  return result;
}

/** Deny arbitrary URLs; only explicitly approved HTTPS domains may be fetched. */
export function assertAllowedJobUrl(value: string, allowedHosts: readonly string[]): URL {
  const url = new URL(value);
  const host = url.hostname.toLowerCase();
  const allowed = allowedHosts.map((entry) => entry.toLowerCase().trim()).filter(Boolean);
  if (url.protocol !== "https:" || url.username || url.password || url.port ||
      (/^(localhost|.*\.localhost|.*\.local)$/.test(host) || isIP(host.replace(/^\[|\]$/g, "")) !== 0) ||
      !allowed.includes(host)) {
    throw new Error("Fuente no autorizada: configure RADAR_ALLOWED_JOB_HOSTS con un dominio HTTPS exacto");
  }
  return url;
}
