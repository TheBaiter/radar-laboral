import { z } from "zod";
import { asPublicationDate, createNormalizedJob, fetchJson, type ConnectorContext, type JobConnector } from "./contracts";

const responseSchema = z.object({ jobs: z.array(z.unknown()) });
const itemSchema = z.object({ id: z.union([z.string(), z.number()]), url: z.string().url(), jobTitle: z.string(), companyName: z.string(), jobGeo: z.string().nullish(), jobDescription: z.string().nullish(), jobIndustry: z.array(z.string()).nullish(), pubDate: z.string().nullish(), salaryMin: z.number().nullish(), salaryMax: z.number().nullish(), salaryCurrency: z.string().nullish(), salaryPeriod: z.string().nullish() });

const knownGeoSlugs = new Set(["argentina", "australia", "canada", "europe", "germany", "india", "latam", "uk", "usa"]);

function toGeoSlug(value: string): string | null {
  const slug = value.trim().toLowerCase().replace(/\s+/g, "-");
  return knownGeoSlugs.has(slug) ? slug : null;
}

export const jobicyConnector: JobConnector = { id: "jobicy", sourceId: "jobicy", transport: "api", provider: "native", label: "Jobicy", endpoint: "https://jobicy.com/api/jobs", capabilities: ["JSON", "Feed 7 días", "Atribución"], filterSupport: {
  keywords: () => "partial",
  locations: () => "partial",
  workModes: (values) => values.every((value) => value === "Remoto") ? "exact" : "partial",
}, async fetchJobs(context: ConnectorContext = {}) {
  const wanted = Math.max(1, Math.min(context.limit ?? 50, 100));
  const params = new URLSearchParams({ count: String(wanted), industry: "engineering" });
  const terms = [context.query, ...(context.keywords ?? [])].filter((value): value is string => Boolean(value?.trim()));
  if (terms.length > 0) params.set("tag", terms.join(" "));
  const geo = context.locations?.length === 1 ? toGeoSlug(context.locations[0]) : null;
  if (geo) params.set("geo", geo);
  const parsed = responseSchema.parse(await fetchJson(`https://jobicy.com/api/jobs?${params}`, context.signal));
  return parsed.jobs.flatMap((value) => { const item = itemSchema.safeParse(value); if (!item.success) return []; const job = item.data; const salary = job.salaryMin || job.salaryMax ? `${job.salaryCurrency ?? ""} ${job.salaryMin ?? ""}${job.salaryMax ? ` — ${job.salaryMax}` : ""} / ${job.salaryPeriod ?? ""}`.trim() : null; return [createNormalizedJob({ externalId: String(job.id), source: "jobicy", sourceLabel: "Jobicy", title: job.jobTitle, company: job.companyName, location: job.jobGeo ?? "Remote", salary, postedAt: asPublicationDate(job.pubDate), url: job.url, tags: job.jobIndustry ?? [], description: job.jobDescription ?? "", workMode: "Remoto" })]; }).slice(0, wanted);
} };
