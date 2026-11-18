import { z } from "zod";
import { createNormalizedJob, fetchJson, asWorkMode, type JobConnector } from "./contracts";

const recordSchema = z.object({
  id: z.union([z.string(), z.number()]),
  attributes: z.object({
    title: z.string().min(1),
    description: z.string().nullish(),
    functions: z.string().nullish(),
    public_url: z.string().nullish(),
    remote: z.boolean().nullish(),
    remote_modality: z.string().nullish(),
    remote_zone: z.string().nullish(),
    countries: z.array(z.string()).nullish(),
    published_at: z.union([z.string(), z.number()]).nullish(),
    publication_date: z.union([z.string(), z.number()]).nullish(),
    min_salary: z.number().nullish(),
    max_salary: z.number().nullish(),
    salary_currency: z.string().nullish(),
    salary_period: z.string().nullish(),
    company_name: z.string().nullish(),
  }).passthrough(),
  links: z.object({ public_url: z.string().url().nullish() }).passthrough().optional(),
  relationships: z.object({
    company: z.object({ data: z.object({ id: z.union([z.string(), z.number()]) }) }).optional(),
  }).passthrough().optional(),
});
const responseSchema = z.object({
  data: z.array(z.unknown()),
  meta: z.object({ total_pages: z.number().int().positive().optional() }).passthrough().optional(),
  included: z.array(z.unknown()).optional(),
});

function publicCompany(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const data = "data" in value ? value.data : value;
  if (!data || typeof data !== "object") return null;
  const attributes = "attributes" in data ? data.attributes : data;
  if (!attributes || typeof attributes !== "object" || !("name" in attributes)) return null;
  return typeof attributes.name === "string" ? attributes.name : null;
}

function postedAt(value: string | number | null | undefined): string {
  if (typeof value === "number") {
    const milliseconds = value < 10_000_000_000 ? value * 1000 : value;
    return new Date(milliseconds).toISOString();
  }
  if (value && !Number.isNaN(Date.parse(value))) return new Date(value).toISOString();
  return "1970-01-01T00:00:00.000Z";
}

function salaryText(attrs: z.infer<typeof recordSchema>["attributes"]): string | null {
  const values = [attrs.min_salary, attrs.max_salary].filter((value): value is number => value != null);
  if (values.length === 0) return null;
  return `${attrs.salary_currency ?? "Moneda no informada"} ${values.join(" - ")} / ${attrs.salary_period ?? "periodo no informado"}`;
}

/** Official public category feed; no account or private recruiter API is used. */
export const getOnBoardConnector: JobConnector = {
  id: "getonbrd",
  sourceId: "getonbrd",
  transport: "api",
  provider: "native",
  label: "Get on Board",
  endpoint: "https://www.getonbrd.com/api/v0/categories/programming/jobs",
  capabilities: ["JSON", "LATAM", "Programacion", "Sin API key"],
  async fetchJobs(context = {}) {
    const wanted = Math.max(1, Math.min(context.limit ?? 25, 120));
    const jobs: ReturnType<typeof createNormalizedJob>[] = [];
    const terms = context.query?.toLowerCase().trim().split(/\s+/).filter(Boolean) ?? [];
    for (let page = 1; jobs.length < wanted && page <= 3; page++) {
      const params = new URLSearchParams({ page: String(page), per_page: String(Math.min(120, Math.max(60, wanted))), "expand[]": "company" });
      const response = responseSchema.parse(await fetchJson(`${this.endpoint}?${params}`, context.signal));
      for (const value of response.data) {
        const item = recordSchema.safeParse(value);
        if (!item.success) continue;
        const attrs = item.data.attributes;
        const publicUrl = item.data.links?.public_url ?? attrs.public_url;
        if (!publicUrl || !URL.canParse(publicUrl) || !["http:", "https:"].includes(new URL(publicUrl).protocol)) continue;
        const relation = "company" in attrs ? attrs.company : undefined;
        const companyId = item.data.relationships?.company?.data.id ??
          (relation && typeof relation === "object" && "data" in relation && relation.data && typeof relation.data === "object" && "id" in relation.data ? relation.data.id : undefined);
        const expandedCompany = companyId == null ? undefined : response.included?.find((entry) => {
          if (!entry || typeof entry !== "object") return false;
          return "id" in entry && String(entry.id) === String(companyId) &&
            "type" in entry && String(entry.type).toLowerCase().includes("company");
        });
        const company = attrs.company_name ?? publicCompany(relation) ??
          publicCompany(expandedCompany) ?? "Empresa no informada";
        const location = attrs.countries?.join(", ") || attrs.remote_zone || "No informado";
        const publishedAtValue = attrs.published_at ?? attrs.publication_date;
        const normalized = createNormalizedJob({
          externalId: String(item.data.id), source: "getonbrd", sourceLabel: "Get on Board", title: attrs.title,
          company, location,
          workMode: attrs.remote ? "Remoto" : asWorkMode(attrs.remote_modality),
          salary: salaryText(attrs),
          postedAt: postedAt(publishedAtValue),
          url: publicUrl,
          description: [attrs.description, attrs.functions].filter(Boolean).join(" "),
          tags: [],
        });
        const searchable = `${normalized.title} ${normalized.description} ${normalized.tags.join(" ")}`.toLowerCase();
        if (terms.length > 0 && !terms.every((term) => searchable.includes(term))) continue;
        jobs.push(normalized);
        if (jobs.length >= wanted) break;
      }
      if (response.data.length === 0 || (response.meta?.total_pages && page >= response.meta.total_pages)) break;
    }
    // The public category feed is a category scan; terms were applied locally.
    return jobs;
  },
};
