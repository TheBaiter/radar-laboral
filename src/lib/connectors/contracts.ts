import { z } from "zod";
import { jobSchema } from "@/lib/jobs/types";
import { normalizeText, stripHtml } from "@/lib/jobs/normalize";

export const normalizedJobSchema = jobSchema.omit({ id: true, isFixture: true });
export type NormalizedJob = z.infer<typeof normalizedJobSchema>;

export type ConnectorContext = { query?: string; limit?: number; signal?: AbortSignal };

export type ConnectorFetchResult = {
  jobs: NormalizedJob[];
  received: number;
  invalid: number;
};

export class ConnectorHttpError extends Error {
  constructor(readonly status: number, readonly hostname: string, readonly retryAfter: string | null) {
    super(`HTTP ${status} al consultar ${hostname}`);
    this.name = "ConnectorHttpError";
  }
}

export type JobConnector = {
  id: string;
  label: string;
  endpoint: string;
  capabilities: string[];
  fetchJobs: (context?: ConnectorContext) => Promise<NormalizedJob[] | ConnectorFetchResult>;
};

export type NormalizedJobInput = Omit<NormalizedJob, "description" | "discoveredAt" | "isNew" | "matchScore" | "sourceLabel" | "workMode"> & { description?: string; sourceLabel?: string; workMode?: NormalizedJob["workMode"] };

export async function fetchJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "radar-laboral/0.1" }, signal, cache: "no-store" });
  if (!response.ok) throw new ConnectorHttpError(response.status, new URL(url).hostname, response.headers.get("retry-after"));
  return response.json();
}

export function asWorkMode(value: string | null | undefined): NormalizedJob["workMode"] {
  const normalized = normalizeText(value).toLowerCase();
  if (normalized.includes("hybrid") || normalized.includes("híbr")) return "Híbrido";
  if (normalized.includes("on-site") || normalized.includes("onsite") || normalized.includes("presencial")) return "Presencial";
  if (normalized.includes("remote") || normalized.includes("remoto") || normalized.includes("worldwide")) return "Remoto";
  return "No informado";
}

export function createNormalizedJob(input: NormalizedJobInput): NormalizedJob {
  const discoveredAt = new Date().toISOString();
  return normalizedJobSchema.parse({
    ...input,
    externalId: input.externalId.trim(),
    source: input.source.trim(),
    sourceLabel: input.sourceLabel?.trim() || input.source.trim(),
    title: input.title.trim(),
    company: input.company.trim(),
    location: input.location.trim() || "No informado",
    salary: input.salary?.trim() || null,
    description: stripHtml(input.description),
    tags: input.tags.map((tag) => tag.trim()).filter(Boolean),
    discoveredAt,
    workMode: input.workMode ?? "No informado",
    matchScore: 0,
    isNew: false,
  });
}

/** Keeps one malformed provider row from discarding the rest of a provider response. */
export function tryCreateNormalizedJob(input: NormalizedJobInput): NormalizedJob | null {
  try {
    return createNormalizedJob(input);
  } catch {
    return null;
  }
}
