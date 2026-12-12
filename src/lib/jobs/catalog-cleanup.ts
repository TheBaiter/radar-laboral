import { createHash } from "node:crypto";
import { catalogStatus } from "./catalog-lifecycle";
import { getLocalCatalogPath, readLocalCatalog, updateLocalCatalog, type LocalCatalogState } from "./local-store";
import { canonicalizeUrl } from "./normalize";
import type { RemovedOffer } from "./removed-offers";

/** A strict UTC day cutoff. Old is not the same as remotely confirmed closed. */
function cutoff(before: string) {
  const parsed = new Date(before + "T00:00:00.000Z");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(before) || !Number.isFinite(parsed.valueOf()) ||
      parsed.toISOString().slice(0, 10) !== before) throw new Error("USAGE");
  return parsed.valueOf();
}

function plan(state: LocalCatalogState | null, before: string, now: Date) {
  const limit = cutoff(before);
  if (limit > now.valueOf()) throw new Error("USAGE");
  const protectedIds = new Set([
    ...(state?.savedJobIds ?? []), ...(state?.selections ?? []).map(item => item.jobId),
    ...(state?.externalStatuses ?? []).map(item => item.jobId),
  ]);
  // A legacy ambiguous identity must never be removed or suppress another live row.
  const idsByIdentity = new Map<string, Set<string>>();
  const idCounts = new Map<string, number>();
  const register = (id: string, url: string, source: string, externalId: string) => {
    for (const key of ["url:" + canonicalizeUrl(url), "source:" + JSON.stringify([source, externalId])]) {
      const owners = idsByIdentity.get(key) ?? new Set<string>();
      owners.add(id);
      idsByIdentity.set(key, owners);
    }
  };
  for (const job of state?.jobs ?? []) {
    idCounts.set(job.id, (idCounts.get(job.id) ?? 0) + 1);
    register(job.id, job.url, job.source, job.externalId);
  }
  for (const link of state?.sourceLinks ?? []) register(link.jobId, link.sourceUrl, link.source, link.externalId);
  for (const owners of idsByIdentity.values()) if (owners.size > 1) owners.forEach(id => protectedIds.add(id));
  for (const [id, count] of idCounts) if (count > 1) protectedIds.add(id);
  const old = (state?.jobs ?? []).filter(job => {
    const saved = Date.parse(job.lifecycle?.firstSavedAt ?? "");
    return Number.isFinite(saved) && saved < limit && catalogStatus(job, now) !== "active";
  });
  const candidates = old.filter(job => !protectedIds.has(job.id)).sort((a, b) => a.id.localeCompare(b.id));
  const ids = new Set(candidates.map(job => job.id));
  const links = (state?.sourceLinks ?? []).filter(link => ids.has(link.jobId));
  const rows = candidates.map(job => ({ id: job.id, url: job.url, title: job.title,
    firstSavedAt: job.lifecycle!.firstSavedAt!, status: catalogStatus(job, now) }));
  // Bind the confirmation to the actual catalog path, cutoff, records, status and aliases.
  const token = createHash("sha256").update(JSON.stringify({ path: getLocalCatalogPath(), before, candidates, links, rows })).digest("hex");
  return { candidates, links, token, rows, protectedCount: old.length - candidates.length };
}

export async function previewCleanup(before: string, now = new Date()) {
  const result = plan(await readLocalCatalog(), before, now);
  return { version: 1, operation: "cleanup-preview", before, count: result.rows.length,
    protectedCount: result.protectedCount, rows: result.rows, token: result.token, removed: 0 };
}

/** Recheck under the same catalog lock; no implicit cleanup, including on a stale preview. */
export async function applyCleanup(before: string, token: string, now = new Date()) {
  if (!/^[a-f0-9]{64}$/.test(token)) throw new Error("USAGE");
  let removed: RemovedOffer[] = [];
  const result = await updateLocalCatalog(state => {
    const current = plan(state, before, now);
    if (current.token !== token) throw new Error("CLEANUP_CHANGED");
    if (!current.candidates.length) return state;
    removed = current.candidates.map(job => {
      const links = current.links.filter(link => link.jobId === job.id);
      return { id: job.id, urls: [...new Set([job.url, ...links.map(link => link.sourceUrl)].map(canonicalizeUrl))],
        identities: [{ source: job.source, externalId: job.externalId },
          ...links.map(link => ({ source: link.source, externalId: link.externalId }))],
        firstSavedAt: job.lifecycle!.firstSavedAt!, removedAt: now.toISOString() };
    });
    const ids = new Set(removed.map(item => item.id));
    return { ...state, jobs: state.jobs.filter(job => !ids.has(job.id)),
      sourceLinks: state.sourceLinks.filter(link => !ids.has(link.jobId)),
      removedOffers: [...(state.removedOffers ?? []), ...removed] };
  });
  for (const item of removed) {
    if (result.jobs.some(job => job.id === item.id) || result.sourceLinks.some(link => link.jobId === item.id) ||
      !result.removedOffers?.some(value => JSON.stringify(value) === JSON.stringify(item))) throw new Error("READBACK_MISMATCH");
  }
  return { version: 1, operation: "cleanup-apply", removed: removed.length,
    readbackVerified: removed.length, rows: removed.map(item => ({ id: item.id, url: item.urls[0], removedAt: item.removedAt })) };
}
