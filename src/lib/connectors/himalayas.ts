import { z } from "zod";
import { createNormalizedJob, fetchJson, type JobConnector } from "./contracts";

const responseSchema = z.object({ jobs: z.array(z.unknown()) });
const itemSchema = z.object({
  guid: z.string().url(),
  title: z.string().min(1),
  companyName: z.string().min(1),
  applicationLink: z.string().url(),
  description: z.string().nullish(),
  excerpt: z.string().nullish(),
  locationRestrictions: z.array(z.unknown()).nullish(),
  categories: z.array(z.unknown()).nullish(),
  currency: z.string().nullish(),
  minSalary: z.number().nullish(),
  maxSalary: z.number().nullish(),
  salaryPeriod: z.string().nullish(),
  pubDate: z.number().nullish(),
  expiryDate: z.number().nullish(),
});

function locationText(restrictions: unknown[] | null | undefined): string {
  const names = (restrictions ?? []).flatMap((country) => {
    if (typeof country === "string") return [country];
    if (country && typeof country === "object" && "name" in country &&
        typeof country.name === "string") return [country.name];
    return [];
  });
  return names.length > 0 ? names.join(", ") : "Worldwide";
}

function salaryText(job: z.infer<typeof itemSchema>): string | null {
  if (job.minSalary == null && job.maxSalary == null) return null;
  const parts = [job.minSalary, job.maxSalary].filter((value): value is number => value != null);
  return `${job.currency ?? "Moneda no informada"} ${parts.join(" - ")} / ${job.salaryPeriod ?? "periodo no informado"}`;
}

/** Official search endpoint; country=AR includes worldwide jobs eligible for Argentina. */
export const himalayasConnector: JobConnector = {
  id: "himalayas",
  sourceId: "himalayas",
  transport: "api",
  provider: "native",
  label: "Himalayas",
  endpoint: "https://himalayas.app/jobs/api/search",
  capabilities: ["JSON", "Argentina", "Remoto", "Atribucion"],
  filterSupport: {
    // Himalayas documents q as a free-text search parameter.
    keywords: () => "partial",
    // This adapter intentionally scopes the public search to Argentina plus worldwide roles.
    locations: () => "partial",
    workModes: (values) => values.every((value) => value === "Remoto") ? "exact" : "partial",
  },
  async fetchJobs(context = {}) {
    const wanted = Math.max(1, Math.min(context.limit ?? 20, 60));
    const jobs: ReturnType<typeof createNormalizedJob>[] = [];
    for (let page = 1; jobs.length < wanted && page <= Math.ceil(wanted / 20); page++) {
      const params = new URLSearchParams({ country: "AR", sort: "recent", page: String(page) });
      const terms = [context.query, ...(context.keywords ?? [])].filter((value): value is string => Boolean(value?.trim()));
      if (terms.length > 0) params.set("q", terms.join(" "));
      const response = responseSchema.parse(await fetchJson(`${this.endpoint}?${params}`, context.signal));
      for (const value of response.jobs) {
        const parsed = itemSchema.safeParse(value);
        if (!parsed.success) continue;
        const job = parsed.data;
        if (job.expiryDate != null && job.expiryDate * 1000 < Date.now()) continue;
        const tags = (job.categories ?? []).filter((tag): tag is string => typeof tag === "string");
        jobs.push(createNormalizedJob({
          externalId: job.guid,
          source: "himalayas", sourceLabel: "Himalayas",
          title: job.title,
          company: job.companyName,
          location: locationText(job.locationRestrictions),
          workMode: "Remoto",
          salary: salaryText(job),
          postedAt: job.pubDate != null ? new Date(job.pubDate * 1000).toISOString() : "1970-01-01T00:00:00.000Z",
          url: job.applicationLink,
          description: job.description ?? job.excerpt ?? "",
          tags,
        }));
        if (jobs.length >= wanted) break;
      }
      if (response.jobs.length < 20) break;
    }
    return jobs;
  },
};
