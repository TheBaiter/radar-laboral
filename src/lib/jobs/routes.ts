/** Builds a single dynamic route segment for provider IDs that may contain URLs or slashes. */
export function jobDetailPath(jobId: string): string {
  return `/jobs/${encodeURIComponent(jobId)}`;
}

export type JobCatalogView = "all" | "technical" | "saved" | "selected";

/** Builds the shareable catalog URL for one catalog view. */
export function jobCatalogPath(view: JobCatalogView): string {
  return view === "all" ? "/jobs" : `/jobs?view=${view}`;
}

/** Reconstructs provider IDs after a catch-all route has split an encoded URL into path segments. */
export function jobDetailIdCandidates(idSegments: string[]): string[] {
  const joined = idSegments.join("/");
  const candidates = new Set<string>([joined]);

  try {
    candidates.add(decodeURIComponent(joined));
  } catch {
    // Keep the raw route value when a malformed percent sequence is present.
  }

  for (const candidate of [...candidates]) {
    const restoredScheme = candidate.replace(/^([^/]+:https?):\/(.*)$/i, "$1://$2");
    candidates.add(restoredScheme);
  }

  return [...candidates];
}
