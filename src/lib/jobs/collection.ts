import { normalizedJobSchema, type JobConnector, type ConnectorContext } from "../connectors/contracts";
import { dedupeJobs } from "./normalize";
import { jobSchema, type Job } from "./types";

export type CollectionFailure = {
  connectorId: string;
  reason: unknown;
};

export type CollectionResult = {
  jobs: Job[];
  received: number;
  valid: number;
  invalid: number;
  duplicates: number;
  failures: CollectionFailure[];
  connectorStats: ConnectorCollectionStats[];
};

export type ConnectorCollectionStats = {
  connectorId: string;
  received: number;
  valid: number;
  invalid: number;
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
  const connectorStats: ConnectorCollectionStats[] = [];
  let received = 0;
  let invalid = 0;

  results.forEach((result, index) => {
    const connector = connectors[index];
    if (result.status === "rejected") {
      failures.push({ connectorId: connector.id, reason: result.reason });
      connectorStats.push({ connectorId: connector.id, received: 0, valid: 0, invalid: 0 });
      return;
    }

    received += result.value.length;
    const stats = { connectorId: connector.id, received: result.value.length, valid: 0, invalid: 0 };
    result.value.forEach((candidate) => {
      const parsed = normalizedJobSchema.safeParse(candidate);
      if (!parsed.success || (connector.sourceId !== undefined && parsed.data.source !== connector.sourceId)) {
        invalid += 1;
        stats.invalid += 1;
        return;
      }

      stats.valid += 1;
      jobs.push(jobSchema.parse({ ...parsed.data, id: `${parsed.data.source}:${parsed.data.externalId}`, isFixture: false }));
    });
    connectorStats.push(stats);
  });

  const unique = dedupeJobs(jobs);
  return { jobs: unique, received, valid: jobs.length, invalid, duplicates: jobs.length - unique.length, failures, connectorStats };
}
