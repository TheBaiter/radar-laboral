import { z } from "zod";
import { jobSchema } from "@/lib/jobs/types";
import { normalizeText, stripHtml } from "@/lib/jobs/normalize";
import type { CollectionMethod, CollectionSource, SearchFilterField } from "@/lib/jobs/search-contract";

export const normalizedJobSchema = jobSchema.omit({ id: true, isFixture: true });
export type NormalizedJob = z.infer<typeof normalizedJobSchema>;

export type ConnectorContext = {
  query?: string;
  keywords?: string[];
  locations?: string[];
  workModes?: string[];
  limit?: number;
  signal?: AbortSignal;
};

export type ConnectorFilterSupportLevel = "exact" | "partial";
export type ConnectorFilterSupport = Partial<Record<SearchFilterField, (values: readonly string[]) => ConnectorFilterSupportLevel>>;

export class ConnectorHttpError extends Error {
  constructor(readonly status: number, readonly hostname: string, readonly retryAfter: string | null) {
    super(`HTTP ${status} al consultar ${hostname}`);
    this.name = "ConnectorHttpError";
  }
}

export const UNKNOWN_PUBLICATION_DATE = "1970-01-01T00:00:00.000Z";

/** Converts provider dates without inventing discovery time when publication is absent or invalid. */
export function asPublicationDate(value: string | null | undefined): string {
  if (!value?.trim()) return UNKNOWN_PUBLICATION_DATE;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : UNKNOWN_PUBLICATION_DATE;
}

export type JobConnector = {
  id: string;
  sourceId?: CollectionSource;
  transport: CollectionMethod;
  provider: "native" | "apify";
  label: string;
  endpoint: string;
  capabilities: string[];
  /**
   * Declares which technical filters this connector applies with validated
   * semantics. `partial` is descriptive only: the planner omits it from exact
   * runs so provider results cannot be presented as fully filtered.
   */
  filterSupport?: ConnectorFilterSupport;
  fetchJobs: (context?: ConnectorContext) => Promise<NormalizedJob[]>;
};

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

export function createNormalizedJob(input: Omit<NormalizedJob, "description" | "discoveredAt" | "isNew" | "sourceLabel" | "workMode"> & { description?: string; workMode?: NormalizedJob["workMode"]; sourceLabel?: string }): NormalizedJob {
  const discoveredAt = new Date().toISOString();
  return normalizedJobSchema.parse({ ...input, sourceLabel: input.sourceLabel ?? input.source, description: stripHtml(input.description), discoveredAt, workMode: input.workMode ?? "No informado", isNew: false });
}
