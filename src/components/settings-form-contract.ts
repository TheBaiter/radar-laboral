import { parseAtsBoardReferences, type CollectionMode, type CollectionSource } from "@/lib/jobs/search-contract";

export type SettingsFormValues = {
  query: string;
  keywords: string;
  locations: string;
  workModes: string[];
  limit: number;
  sourceMode: CollectionMode;
  sources: CollectionSource[];
  atsBoards?: string;
};

/** Converts a comma-separated technical field into a stable, deduplicated list. */
export function splitTechnicalList(value: string): string[] {
  return [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))];
}

/** Builds the versioned search payload without adding identity or applicant data. */
export function settingsToSearchCriteria(values: SettingsFormValues): Record<string, unknown> {
  const includesLocalWeb = values.sourceMode === "selected-sources" && values.sources.includes("local-web");
  const payload: Record<string, unknown> = {
    version: 1,
    query: values.query.trim() || undefined,
    keywords: splitTechnicalList(values.keywords),
    locations: splitTechnicalList(values.locations),
    workModes: values.workModes,
    limit: values.limit,
    sourceMode: values.sourceMode,
    methods: includesLocalWeb ? ["api", "authorized-scraping"] : ["api"],
  };
  if (values.sourceMode === "selected-sources") payload.sources = values.sources;
  const refs = (values.atsBoards ?? "").split(/[\n,]/).map((entry) => entry.trim()).filter(Boolean);
  if (refs.length > 0) payload.providerOptions = { atsBoards: parseAtsBoardReferences(refs) };
  return payload;
}
