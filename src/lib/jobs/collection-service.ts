import { createConnectors, type ConnectorFactoryOptions } from "../connectors";
import type { JobConnector } from "../connectors/contracts";
import { collectJobs, type CollectionContext, type CollectionResult } from "./collection";
import { parseSearchCriteria, type SearchCriteria, type SearchFilterField } from "./search-contract";
import { searchSourceCatalog } from "./search-catalog";

export type SkippedSearchSource = {
  source: string;
  reason: "unavailable" | "method_not_available";
};

export type CollectionPlan = {
  criteria: SearchCriteria;
  connectors: JobConnector[];
  skippedSources: SkippedSearchSource[];
  unavailableMethods: string[];
  unsupportedFilters: SearchFilterField[];
  state: "ready" | "partial" | "blocked";
};

export type CollectionServiceOptions = ConnectorFactoryOptions & { timeoutMs?: number; connectors?: readonly JobConnector[] };

function selectConnectors(connectors: readonly JobConnector[], criteria: SearchCriteria): JobConnector[] {
  const enabledSourceIds = new Set(searchSourceCatalog.filter((source) => source.availability === "enabled").map((source) => source.id));
  return connectors.filter((connector) => {
    const sourceId = connector.sourceId ?? connector.id;
    const sourceMatches = enabledSourceIds.has(sourceId as SearchCriteria["sources"][number]) &&
      (criteria.sourceMode === "all-enabled" || criteria.sources.includes(sourceId as SearchCriteria["sources"][number]));
    return sourceMatches && criteria.methods.includes(connector.transport);
  });
}
/** Builds the same validated connector plan for CLI and future local server callers. */
export function buildCollectionPlan(input: unknown, options: CollectionServiceOptions = {}): CollectionPlan {
  const criteria = parseSearchCriteria(input);
  const allConnectors = options.connectors ? [...options.connectors] : createConnectors({
    environment: options.environment,
    onApifyConfigError: options.onApifyConfigError,
  });
  const connectors = selectConnectors(allConnectors, criteria);
  const selectedSourceIds = criteria.sourceMode === "all-enabled"
    ? searchSourceCatalog.filter((source) => source.availability === "enabled").map((source) => source.id)
    : criteria.sources;
  const skippedSources = selectedSourceIds.flatMap((source): SkippedSearchSource[] => {
    const catalogEntry = searchSourceCatalog.find((entry) => entry.id === source);
    if (!catalogEntry || catalogEntry.availability === "unavailable") return [{ source, reason: "unavailable" }];
    if (!connectors.some((connector) => (connector.sourceId ?? connector.id) === source)) return [{ source, reason: "method_not_available" }];
    return [];
  });
  const implementedMethods = new Set(allConnectors.map((connector) => connector.transport));
  const unavailableMethods = criteria.methods.filter((method) => !implementedMethods.has(method));
  const unsupportedFilters: SearchFilterField[] = [];
  if (criteria.keywords.length > 0) unsupportedFilters.push("keywords");
  if (criteria.locations.length > 0) unsupportedFilters.push("locations");
  if (criteria.workModes.length > 0) unsupportedFilters.push("workModes");
  // The schema guarantees at least one selected source, so an empty connector set
  // is always a blocked execution rather than a partial one.
  const hasBlockedSelection = connectors.length === 0;
  const state = hasBlockedSelection ? "blocked" : skippedSources.length > 0 || unavailableMethods.length > 0 ? "partial" : "ready";
  return { criteria, connectors, skippedSources, unavailableMethods, unsupportedFilters, state };
}
/** Executes one explicit collection using the plan and collector shared with the CLI. */
export async function executeCollection(input: unknown, options: CollectionServiceOptions = {}): Promise<CollectionPlan & { result: CollectionResult }> {
  const plan = buildCollectionPlan(input, options);
  const context: CollectionContext = {
    limit: plan.criteria.limit,
    timeoutMs: options.timeoutMs,
    query: plan.criteria.query,
    keywords: plan.criteria.keywords,
    locations: plan.criteria.locations,
    workModes: plan.criteria.workModes,
  };
  const result = await collectJobs(plan.connectors, context);
  return { ...plan, result };
}
