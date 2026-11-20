import { createConnectors, type ConnectorFactoryOptions } from "../connectors";
import type { JobConnector } from "../connectors/contracts";
import { collectJobs, type CollectionContext, type CollectionResult } from "./collection";
import { parseSearchCriteria, type SearchCriteria, type SearchFilterField } from "./search-contract";
import { searchSourceCatalog } from "./search-catalog";

export type SkippedSearchSource = {
  source: string;
  reason: "unavailable" | "requires_configuration" | "method_not_available" | "filter_not_supported";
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

function selectConnectors(connectors: readonly JobConnector[], criteria: SearchCriteria, enabledSourceIds: ReadonlySet<string>): JobConnector[] {
  return connectors.filter((connector) => {
    const sourceId = connector.sourceId ?? connector.id;
    const sourceMatches = enabledSourceIds.has(sourceId as SearchCriteria["sources"][number]) &&
      (criteria.sourceMode === "all-enabled" || criteria.sources.includes(sourceId as SearchCriteria["sources"][number]));
    return sourceMatches && criteria.methods.includes(connector.transport);
  });
}
function buildParsedCollectionPlan(criteria: SearchCriteria, options: CollectionServiceOptions = {}): CollectionPlan {
  const configuredAtsSources = new Set((criteria.providerOptions.atsBoards ?? []).map((board) => board.source));
  const localSourceSelected = criteria.sourceMode === "selected-sources" && criteria.sources.includes("local-web");
  const enabledSourceIds = new Set(searchSourceCatalog
    .filter((source) => source.availability === "enabled" ||
      (source.availability === "requires-configuration" && configuredAtsSources.has(source.id as "greenhouse" | "lever" | "ashby")) ||
      (source.id === "local-web" && localSourceSelected))
    .map((source) => source.id));
  const allConnectors = options.connectors ? [...options.connectors] : createConnectors({
    atsBoards: criteria.providerOptions.atsBoards,
    localEmployerIds: localSourceSelected ? criteria.providerOptions.localEmployerIds ?? [] : undefined,
    environment: options.environment,
    onApifyConfigError: options.onApifyConfigError,
  });
  const candidateConnectors = selectConnectors(allConnectors, criteria, enabledSourceIds);
  const selectedSourceIds = criteria.sourceMode === "all-enabled"
    ? [...enabledSourceIds]
    : criteria.sources;
  const skippedSources = selectedSourceIds.flatMap((source): SkippedSearchSource[] => {
    const catalogEntry = searchSourceCatalog.find((entry) => entry.id === source);
    if (!catalogEntry || catalogEntry.availability === "unavailable") return [{ source, reason: "unavailable" }];
    if (catalogEntry.availability === "requires-configuration" && source !== "local-web" && !configuredAtsSources.has(source as "greenhouse" | "lever" | "ashby")) return [{ source, reason: "requires_configuration" }];
    if (!candidateConnectors.some((connector) => (connector.sourceId ?? connector.id) === source)) return [{ source, reason: "method_not_available" }];
    return [];
  });
  const implementedMethods = new Set(allConnectors.map((connector) => connector.transport));
  const unavailableMethods = criteria.methods.filter((method) => !implementedMethods.has(method));
  const filterValues: Record<SearchFilterField, readonly string[]> = {
    keywords: criteria.keywords,
    locations: criteria.locations,
    workModes: criteria.workModes,
  };
  const unsupportedFilters = (Object.entries(filterValues) as Array<[SearchFilterField, readonly string[]]>).flatMap(([field, values]) => {
    if (values.length === 0) return [];
    // With no executable connector, every requested filter is unapplied. This
    // keeps the blocked diagnostic honest for method/source mismatches too.
    if (candidateConnectors.length === 0) return [field];
    const supportedByEveryConnector = candidateConnectors.every((connector) => connector.filterSupport?.[field]?.(values) === "exact");
    return supportedByEveryConnector ? [] : [field];
  });
  const filterUnsupportedSources = candidateConnectors
    .filter((connector) => (Object.entries(filterValues) as Array<[SearchFilterField, readonly string[]]>).some(([field, values]) => values.length > 0 && connector.filterSupport?.[field]?.(values) !== "exact"))
    .map((connector) => connector.sourceId ?? connector.id)
    .filter((source, index, sources) => sources.indexOf(source) === index);
  const connectors = criteria.sourceMode === "all-enabled"
    ? candidateConnectors.filter((connector) => !filterUnsupportedSources.includes(connector.sourceId ?? connector.id))
    : filterUnsupportedSources.length > 0 ? [] : candidateConnectors;
  const skippedWithUnsupportedFilters = filterUnsupportedSources.map((source): SkippedSearchSource => ({ source, reason: "filter_not_supported" }));
  const allSkippedSources = [...skippedSources, ...skippedWithUnsupportedFilters.filter((skipped) => !skippedSources.some((existing) => existing.source === skipped.source))];
  // A plan with unsupported criteria must not call a provider and must not
  // persist an unfiltered result as an exact match. `all-enabled` may continue
  // with only sources that can apply every requested filter, as an explicit
  // partial plan; an explicitly selected unsupported source blocks the run.
  const hasBlockedSelection = connectors.length === 0;
  const state = hasBlockedSelection ? "blocked" : allSkippedSources.length > 0 || unavailableMethods.length > 0 || unsupportedFilters.length > 0 ? "partial" : "ready";
  return { criteria, connectors, skippedSources: allSkippedSources, unavailableMethods, unsupportedFilters, state };
}

/** Builds the same validated connector plan for CLI and future local server callers. */
export function buildCollectionPlan(input: unknown, options: CollectionServiceOptions = {}): CollectionPlan {
  return buildParsedCollectionPlan(parseSearchCriteria(input), options);
}

async function executeParsedCollectionInternal(criteria: SearchCriteria, options: CollectionServiceOptions = {}): Promise<CollectionPlan & { result: CollectionResult }> {
  const plan = buildParsedCollectionPlan(criteria, options);
  if (plan.state === "blocked") return { ...plan, result: await collectJobs([]) };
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

/** Executes one raw, validated-on-entry collection using the shared planner. */
export async function executeCollection(input: unknown, options: CollectionServiceOptions = {}): Promise<CollectionPlan & { result: CollectionResult }> {
  return executeParsedCollectionInternal(parseSearchCriteria(input), options);
}

/** Executes a criteria object that already passed parseSearchCriteria at a caller boundary. */
export async function executeParsedCollection(criteria: SearchCriteria, options: CollectionServiceOptions = {}): Promise<CollectionPlan & { result: CollectionResult }> {
  return executeParsedCollectionInternal(criteria, options);
}
