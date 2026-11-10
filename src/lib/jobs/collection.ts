import { normalizedJobSchema, type JobConnector, type ConnectorContext, type ConnectorFetchResult, type NormalizedJob } from "../connectors/contracts";
import { dedupeJobs } from "./normalize";
import { jobSchema, type Job } from "./types";

export type CollectionFailure = {
  connectorId: string;
  reason: unknown;
};

export type CollectionSourceStats = {
  connectorId: string;
  received: number;
  valid: number;
  invalid: number;
  complete: boolean;
};

export type CollectionResult = {
  jobs: Job[];
  received: number;
  valid: number;
  invalid: number;
  duplicates: number;
  failures: CollectionFailure[];
  sourceStats: CollectionSourceStats[];
};

/**
 * Runs all configured providers without allowing one failure to stop the run.
 * Provider output is validated here so every caller shares the same boundary.
 */
export type CollectionContext = ConnectorContext & { timeoutMs?: number };

export async function collectJobs(connectors: readonly JobConnector[], context: CollectionContext = {}): Promise<CollectionResult> {
  const { timeoutMs, ...providerContext } = context;
  const requestContext = timeoutMs === undefined ? providerContext : { ...providerContext, signal: providerContext.signal ?? AbortSignal.timeout(timeoutMs) };
  const results = await Promise.allSettled(connectors.map((connector) => connector.fetchJobs(requestContext)));
  const jobs: Job[] = [];
  const failures: CollectionFailure[] = [];
  const sourceStats: CollectionSourceStats[] = [];
  let received = 0;
  let invalid = 0;

  results.forEach((result, index) => {
    const connector = connectors[index];
    if (result.status === "rejected") {
      failures.push({ connectorId: connector.id, reason: result.reason });
      sourceStats.push({ connectorId: connector.id, received: 0, valid: 0, invalid: 0, complete: false });
      return;
    }

    const batch: ConnectorFetchResult = Array.isArray(result.value)
      ? { jobs: result.value, received: result.value.length, invalid: 0 }
      : result.value;
    received += batch.received;
    invalid += batch.invalid;
    let sourceValid = 0;
    let sourceInvalid = batch.invalid;
    batch.jobs.forEach((candidate: NormalizedJob) => {
      const parsed = normalizedJobSchema.safeParse(candidate);
      if (!parsed.success) {
        invalid += 1;
        sourceInvalid += 1;
        return;
      }

      jobs.push(jobSchema.parse({ ...parsed.data, id: `${parsed.data.source}:${parsed.data.externalId}`, isFixture: false }));
      sourceValid += 1;
    });
    sourceStats.push({ connectorId: connector.id, received: batch.received, valid: sourceValid, invalid: sourceInvalid, complete: (batch.received === 0 && batch.invalid === 0) || sourceValid > 0 });
  });

  const unique = dedupeJobs(jobs);
  return { jobs: unique, received, valid: jobs.length, invalid, duplicates: jobs.length - unique.length, failures, sourceStats };
}
