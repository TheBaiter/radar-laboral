import { z } from "zod";
import { fetchJson, tryCreateNormalizedJob, type ConnectorContext, type JobConnector } from "./contracts";

const responseSchema = z.object({ jobs: z.array(z.unknown()) });
const itemSchema = z.object({ id: z.union([z.string(), z.number()]), url: z.string().url(), title: z.string(), company_name: z.string(), candidate_required_location: z.string().nullish(), salary: z.string().nullish(), publication_date: z.string(), description: z.string().nullish(), tags: z.array(z.string()).nullish() });

export const remotiveConnector: JobConnector = { id: "remotive", label: "Remotive", endpoint: "https://remotive.com/api/remote-jobs", capabilities: ["JSON", "Software dev", "Sin API key"], async fetchJobs(context: ConnectorContext = {}) {
  const params = new URLSearchParams({ category: "software-dev", limit: String(context.limit ?? 50) });
  if (context.query) params.set("search", context.query);
  const parsed = responseSchema.parse(await fetchJson(`https://remotive.com/api/remote-jobs?${params}`, context.signal));
  const jobs = parsed.jobs.flatMap((value) => { const item = itemSchema.safeParse(value); if (!item.success) return []; const job = item.data; const normalized = tryCreateNormalizedJob({ externalId: String(job.id), source: "remotive", sourceLabel: "Remotive", title: job.title, company: job.company_name, location: job.candidate_required_location ?? "Worldwide", salary: job.salary ?? null, postedAt: job.publication_date, url: job.url, tags: job.tags ?? [], description: job.description ?? "", workMode: "Remoto" }); return normalized ? [normalized] : []; });
  return { jobs, received: parsed.jobs.length, invalid: parsed.jobs.length - jobs.length };
} };
