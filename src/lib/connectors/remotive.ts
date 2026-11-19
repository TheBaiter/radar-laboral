import { z } from "zod";
import { asPublicationDate, createNormalizedJob, fetchJson, type ConnectorContext, type JobConnector } from "./contracts";

const responseSchema = z.object({ jobs: z.array(z.unknown()) });
const itemSchema = z.object({ id: z.union([z.string(), z.number()]), url: z.string().url(), title: z.string(), company_name: z.string(), candidate_required_location: z.string().nullish(), salary: z.string().nullish(), publication_date: z.string().nullish(), description: z.string().nullish(), tags: z.array(z.string()).nullish() });

export const remotiveConnector: JobConnector = { id: "remotive", sourceId: "remotive", transport: "api", provider: "native", label: "Remotive", endpoint: "https://remotive.com/api/remote-jobs", capabilities: ["JSON", "Software dev", "Sin API key"], filterSupport: {
  // The public feed is remote-only; other modalities must be rejected by the planner.
  workModes: (values) => values.every((value) => value === "Remoto") ? "exact" : "partial",
}, async fetchJobs(context: ConnectorContext = {}) {
  const wanted = Math.max(1, Math.min(context.limit ?? 50, 100));
  const params = new URLSearchParams({ category: "software-dev", limit: String(wanted) });
  if (context.query) params.set("search", context.query);
  const parsed = responseSchema.parse(await fetchJson(`https://remotive.com/api/remote-jobs?${params}`, context.signal));
  return parsed.jobs.flatMap((value) => { const item = itemSchema.safeParse(value); if (!item.success) return []; const job = item.data; return [createNormalizedJob({ externalId: String(job.id), source: "remotive", sourceLabel: "Remotive", title: job.title, company: job.company_name, location: job.candidate_required_location ?? "Worldwide", salary: job.salary ?? null, postedAt: asPublicationDate(job.publication_date), url: job.url, tags: job.tags ?? [], description: job.description ?? "", workMode: "Remoto" })]; }).slice(0, wanted);
} };
