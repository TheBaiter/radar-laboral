import { z } from "zod";
import { fetchJson, tryCreateNormalizedJob, type ConnectorContext, type JobConnector } from "./contracts";

const responseSchema = z.object({ jobs: z.array(z.unknown()) });
const itemSchema = z.object({ id: z.union([z.string(), z.number()]), url: z.string().url(), jobTitle: z.string(), companyName: z.string(), jobGeo: z.string().nullish(), jobDescription: z.string().nullish(), jobIndustry: z.array(z.string()).nullish(), pubDate: z.string(), salaryMin: z.number().nullish(), salaryMax: z.number().nullish(), salaryCurrency: z.string().nullish(), salaryPeriod: z.string().nullish() });

export const jobicyConnector: JobConnector = { id: "jobicy", label: "Jobicy", endpoint: "https://jobicy.com/api/jobs", capabilities: ["JSON", "Filtros", "Atribución"], async fetchJobs(context: ConnectorContext = {}) {
  const params = new URLSearchParams({ count: String(Math.min(context.limit ?? 50, 100)), industry: "engineering" });
  if (context.query) params.set("tag", context.query);
  const parsed = responseSchema.parse(await fetchJson(`https://jobicy.com/api/jobs?${params}`, context.signal));
  const jobs = parsed.jobs.flatMap((value) => { const item = itemSchema.safeParse(value); if (!item.success) return []; const job = item.data; const salary = job.salaryMin || job.salaryMax ? `${job.salaryCurrency ?? ""} ${job.salaryMin ?? ""}${job.salaryMax ? ` — ${job.salaryMax}` : ""} / ${job.salaryPeriod ?? ""}`.trim() : null; const normalized = tryCreateNormalizedJob({ externalId: String(job.id), source: "jobicy", sourceLabel: "Jobicy", title: job.jobTitle, company: job.companyName, location: job.jobGeo ?? "Remote", salary, postedAt: job.pubDate, url: job.url, tags: job.jobIndustry ?? [], description: job.jobDescription ?? "", workMode: "Remoto" }); return normalized ? [normalized] : []; });
  return { jobs, received: parsed.jobs.length, invalid: parsed.jobs.length - jobs.length };
} };
