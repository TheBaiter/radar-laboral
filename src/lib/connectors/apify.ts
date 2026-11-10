import { normalizeText } from "@/lib/jobs/normalize";
import { asWorkMode, createNormalizedJob, type ConnectorContext, type JobConnector, type NormalizedJob } from "./contracts";
import type { ApifyConfig } from "../apify/config";
import { ApifyRunError, runApifyActor, type ApifyFetch } from "../apify/client";
import { createApifyUsageRecord, type ApifyUsageRecord } from "../apify/usage";

type RawApifyItem = Record<string, unknown>;
type UsageRecorder = (record: ApifyUsageRecord) => Promise<void> | void;

function asText(item: RawApifyItem, keys: string[]): string | null {
  for (const key of keys) {
    const value = item[key];
    if (typeof value === "string" || typeof value === "number") {
      const normalized = normalizeText(String(value));
      if (normalized) return normalized;
    }
  }
  return null;
}

function asTags(item: RawApifyItem): string[] {
  const value = item.tags ?? item.skills ?? item.technologies;
  if (!Array.isArray(value)) return [];
  return value.flatMap((tag) => typeof tag === "string" ? [normalizeText(tag)] : []).filter(Boolean);
}

/** Maps the documented common Apify dataset shape into the shared normalized job contract. */
export function normalizeApifyItem(value: unknown): NormalizedJob | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const item = value as RawApifyItem;
  const title = asText(item, ["title", "position", "jobTitle", "name"]);
  const company = asText(item, ["company", "companyName", "organization"]);
  const url = asText(item, ["url", "jobUrl", "applyUrl", "link"]);
  if (!title || !company || !url) return null;
  try {
    return createNormalizedJob({
      externalId: asText(item, ["externalId", "id", "jobId"]) ?? url,
      source: "apify",
      sourceLabel: "Apify",
      title,
      company,
      location: asText(item, ["location", "candidateRequiredLocation", "jobGeo"]) ?? "No informado",
      salary: asText(item, ["salary", "salaryText"]),
      postedAt: asText(item, ["postedAt", "publishedAt", "publicationDate", "date"]) ?? "1970-01-01T00:00:00.000Z",
      url,
      tags: asTags(item),
      description: asText(item, ["description", "jobDescription", "summary"]) ?? "",
      workMode: (() => {
        const raw = asText(item, ["workMode", "workType", "employmentType"]);
        return raw ? asWorkMode(raw) : "No informado";
      })(),
    });
  } catch {
    return null;
  }
}

/** Creates the optional Apify provider without importing credentials into the UI or client bundle. */
export function createApifyConnector(config: ApifyConfig, options: { recordUsage?: UsageRecorder; fetcher?: ApifyFetch } = {}): JobConnector {
  let runCount = 0;
  return {
    id: "apify",
    label: "Apify",
    endpoint: `${config.baseUrl}/v2/actors/${config.actorId}/runs`,
    capabilities: ["Actor", "Dataset", "Tope de gasto"],
    async fetchJobs(context: ConnectorContext = {}) {
      if (runCount >= config.maxRunsPerCommand) throw new Error("Apify bloqueado: se alcanzó el máximo de ejecuciones de este comando");
      runCount += 1;
      const input = { ...config.input, ...(context.query ? { query: context.query } : {}), ...(context.limit ? { limit: Math.min(context.limit, config.maxItems) } : {}) };
      try {
        // The REST transport is the cancellable production path when collection supplies its deadline.
        const transport = options.fetcher ?? globalThis.fetch;
        const result = await runApifyActor(config, input, transport, undefined, context.signal);
        await options.recordUsage?.(createApifyUsageRecord(result.run, result.items.length));
      const jobs = result.items.flatMap((item) => {
          const normalized = normalizeApifyItem(item);
          return normalized ? [normalized] : [];
        });
      return { jobs, received: result.items.length, invalid: result.items.length - jobs.length };
      } catch (error) {
        if (error instanceof ApifyRunError) await options.recordUsage?.(createApifyUsageRecord(error.run, 0));
        throw error;
      }
    },
  };
}
