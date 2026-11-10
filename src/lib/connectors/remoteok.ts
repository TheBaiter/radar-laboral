import { z } from "zod";
import { fetchJson, tryCreateNormalizedJob, type ConnectorContext, type JobConnector } from "./contracts";

const itemSchema = z.object({ id: z.union([z.string(), z.number()]), slug: z.string().nullish(), url: z.string().url().nullish(), position: z.string(), company: z.string(), location: z.string().nullish(), description: z.string().nullish(), tags: z.array(z.string()).nullish(), date: z.string().nullish(), salary_min: z.number().nullish(), salary_max: z.number().nullish() });

export const remoteOkConnector: JobConnector = { id: "remoteok", label: "Remote OK", endpoint: "https://remoteok.com/api", capabilities: ["JSON", "Tags", "Sin API key"], async fetchJobs(context: ConnectorContext = {}) {
  const payload = await fetchJson("https://remoteok.com/api", context.signal);
  if (!Array.isArray(payload)) throw new Error("Remote OK devolvió un formato inesperado");
  const hasLegalHeader = Boolean(payload[0] && typeof payload[0] === "object" && !Array.isArray(payload[0]) && (payload[0] as { legal?: unknown }).legal === true);
  const items = hasLegalHeader ? payload.slice(1) : payload;
  const limitedItems = items.slice(0, context.limit ?? 50);
  const jobs = limitedItems.flatMap((value) => { const item = itemSchema.safeParse(value); if (!item.success) return []; const job = item.data; const url = job.url; if (!url) return []; const salary = job.salary_min || job.salary_max ? `USD ${job.salary_min ?? ""}${job.salary_max ? ` — ${job.salary_max}` : ""}`.trim() : null; const normalized = tryCreateNormalizedJob({ externalId: String(job.id), source: "remoteok", sourceLabel: "Remote OK", title: job.position, company: job.company, location: job.location ?? "Worldwide", salary, postedAt: job.date || "1970-01-01T00:00:00.000Z", url, tags: job.tags ?? [], description: job.description ?? "", workMode: "Remoto" }); return normalized ? [normalized] : []; });
  return { jobs, received: limitedItems.length, invalid: limitedItems.length - jobs.length };
} };
