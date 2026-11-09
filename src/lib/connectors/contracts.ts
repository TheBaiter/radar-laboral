import { z } from "zod";
import { jobSchema } from "@/lib/jobs/types";
import { normalizeText, stripHtml } from "@/lib/jobs/normalize";

export const normalizedJobSchema = jobSchema.omit({ id: true, isFixture: true });
export type NormalizedJob = z.infer<typeof normalizedJobSchema>;

export type ConnectorContext = { query?: string; limit?: number; signal?: AbortSignal };

export type JobConnector = {
  id: string;
  label: string;
  endpoint: string;
  capabilities: string[];
  fetchJobs: (context?: ConnectorContext) => Promise<NormalizedJob[]>;
};

export async function fetchJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "radar-laboral/0.1" }, signal, cache: "no-store" });
  if (!response.ok) throw new Error(`HTTP ${response.status} al consultar ${new URL(url).hostname}`);
  return response.json();
}

export function asWorkMode(value: string | null | undefined): NormalizedJob["workMode"] {
  const normalized = normalizeText(value).toLowerCase();
  if (normalized.includes("hybrid") || normalized.includes("híbr")) return "Híbrido";
  if (normalized.includes("on-site") || normalized.includes("onsite") || normalized.includes("presencial")) return "Presencial";
  return "Remoto";
}

export function createNormalizedJob(input: Omit<NormalizedJob, "description" | "discoveredAt" | "isNew" | "matchScore" | "sourceLabel" | "workMode"> & { description?: string; workMode?: NormalizedJob["workMode"] }): NormalizedJob {
  const discoveredAt = new Date().toISOString();
  return normalizedJobSchema.parse({ ...input, sourceLabel: input.source, description: stripHtml(input.description), discoveredAt, workMode: input.workMode ?? "No informado", matchScore: 0, isNew: false });
}
