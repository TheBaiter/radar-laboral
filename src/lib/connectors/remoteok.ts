import { z } from "zod";
import { asPublicationDate, createNormalizedJob, fetchJson, type ConnectorContext, type JobConnector } from "./contracts";

const itemSchema = z.object({ id: z.union([z.string(), z.number()]), slug: z.string().nullish(), url: z.string().url().nullish(), position: z.string(), company: z.string(), location: z.string().nullish(), description: z.string().nullish(), tags: z.array(z.string()).nullish(), date: z.string().nullish(), salary_min: z.number().nullish(), salary_max: z.number().nullish() });

export const remoteOkConnector: JobConnector = { id: "remoteok", sourceId: "remoteok", transport: "api", provider: "native", label: "Remote OK", endpoint: "https://remoteok.com/api", capabilities: ["JSON", "Feed remoto", "Sin API key"], filterSupport: {
  // Remote OK exposes a remote-only public feed; it has no validated location or modality parameter.
  workModes: (values) => values.every((value) => value === "Remoto") ? "exact" : "partial",
}, async fetchJobs(context: ConnectorContext = {}) {
  const payload = await fetchJson("https://remoteok.com/api", context.signal);
  if (!Array.isArray(payload)) throw new Error("Remote OK devolvió un formato inesperado");
  const wanted = Math.max(1, Math.min(context.limit ?? 50, 100));
  const terms = context.query?.toLowerCase().trim().split(/\s+/).filter(Boolean) ?? [];
  return payload.slice(1).flatMap((value) => { const item = itemSchema.safeParse(value); if (!item.success) return []; const job = item.data; const url = job.url; if (!url) return []; const salary = job.salary_min || job.salary_max ? `USD ${job.salary_min ?? ""}${job.salary_max ? ` — ${job.salary_max}` : ""}`.trim() : null; const searchable = `${job.position} ${job.company} ${job.location ?? ""} ${(job.tags ?? []).join(" ")} ${job.description ?? ""}`.toLowerCase(); if (terms.length > 0 && !terms.every((term) => searchable.includes(term))) return []; return [createNormalizedJob({ externalId: String(job.id), source: "remoteok", sourceLabel: "Remote OK", title: job.position, company: job.company, location: job.location?.trim() || "Worldwide", salary, postedAt: asPublicationDate(job.date), url, tags: job.tags ?? [], description: job.description ?? "", workMode: "Remoto" })]; }).slice(0, wanted);
} };
