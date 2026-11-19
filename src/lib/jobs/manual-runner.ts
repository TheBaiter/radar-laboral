import {
  hasSupabaseAdminConfig,
  persistJobs as persistCatalogJobs,
  recordSourceRuns as recordCatalogSourceRuns,
  type PersistenceSummary,
  type SourceRunDiagnostics,
} from "../supabase/admin";
import type { JobConnector } from "../connectors/contracts";
import { executeParsedCollection, type CollectionPlan } from "./collection-service";
import type { CollectionResult } from "./collection";
import { parseSearchCriteria, type SearchCriteria } from "./search-contract";
import type { Job } from "./types";

type PersistJobs = (jobs: Job[]) => Promise<{ insertedOrUpdated: number; bySource?: PersistenceSummary["bySource"] }>;
type RecordSourceRuns = (
  connectors: readonly JobConnector[],
  result: CollectionResult,
  startedAt: string,
  criteria: SearchCriteria,
  diagnostics?: SourceRunDiagnostics,
  persistence?: PersistenceSummary,
) => Promise<number>;

export type ManualRunDependencies = {
  configured?: boolean;
  connectors?: readonly JobConnector[];
  environment?: Record<string, string | undefined>;
  persistJobs?: PersistJobs;
  recordSourceRuns?: RecordSourceRuns;
  timeoutMs?: number;
};

export type ManualRunOutcome =
  | { kind: "persistence-unavailable"; origin: "fallback"; criteria: SearchCriteria }
  | { kind: "duplicate"; origin: "supabase"; criteria: SearchCriteria }
  | { kind: "blocked"; origin: "supabase"; plan: CollectionPlan; result: CollectionResult }
  | {
      kind: "completed";
      origin: "supabase";
      plan: CollectionPlan;
      result: CollectionResult;
      persistedCount: number;
      recordedRuns: number;
    };

const activeRuns = new Set<string>();

/** Requires both the admin key and the explicit Supabase data mode before writes. */
export function isManualPersistenceConfigured(adminConfig: boolean, dataMode: string | undefined): boolean {
  return adminConfig && dataMode === "supabase";
}

function criteriaKey(criteria: SearchCriteria): string {
  return JSON.stringify({
    ...criteria,
    keywords: [...criteria.keywords].sort(),
    locations: [...criteria.locations].sort(),
    workModes: [...criteria.workModes].sort(),
    sources: [...criteria.sources].sort(),
    methods: [...criteria.methods].sort(),
  });
}

/**
 * Runs one explicit server-local collection through the same planner as the CLI.
 * The persistence boundary is injected for deterministic tests and remains
 * outside the browser bundle.
 */
export async function runManualCollection(input: unknown, dependencies: ManualRunDependencies = {}): Promise<ManualRunOutcome> {
  const criteria = parseSearchCriteria(input);
  return runParsedManualCollection(criteria, dependencies);
}

/** Runs an already validated contract without transforming its defaults twice at a caller boundary. */
export async function runParsedManualCollection(criteria: SearchCriteria, dependencies: ManualRunDependencies = {}): Promise<ManualRunOutcome> {
  const environment: Record<string, string | undefined> = Object.assign({}, process.env, dependencies.environment);
  const configured = dependencies.configured ?? isManualPersistenceConfigured(hasSupabaseAdminConfig, environment.RADAR_DATA_MODE);
  if (!configured) {
    return { kind: "persistence-unavailable", origin: "fallback", criteria };
  }

  const key = criteriaKey(criteria);
  if (activeRuns.has(key)) return { kind: "duplicate", origin: "supabase", criteria };
  activeRuns.add(key);

  try {
    const startedAt = new Date().toISOString();
    const execution = await executeParsedCollection(criteria, {
      connectors: dependencies.connectors,
      environment,
      timeoutMs: dependencies.timeoutMs ?? 30_000,
    });
    if (execution.state === "blocked") return { kind: "blocked", origin: "supabase", plan: execution, result: execution.result };

    const persistJobs = dependencies.persistJobs ?? persistCatalogJobs;
    const recordSourceRuns = dependencies.recordSourceRuns ?? recordCatalogSourceRuns;
    const persistence = await persistJobs(execution.result.jobs);
    const persistenceSummary: PersistenceSummary = { insertedOrUpdated: persistence.insertedOrUpdated, bySource: persistence.bySource ?? {} };
    const recordedRuns = await recordSourceRuns(execution.connectors, execution.result, startedAt, criteria, execution, persistenceSummary);
    return { kind: "completed", origin: "supabase", plan: execution, result: execution.result, persistedCount: persistence.insertedOrUpdated, recordedRuns };
  } finally {
    activeRuns.delete(key);
  }
}
