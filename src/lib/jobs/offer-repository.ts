import { loadEnvConfig } from "@next/env";
import { z } from "zod";
import { readLocalCatalog, updateLocalCatalog, type LocalCatalogState } from "./local-store";
import {
  CatalogError, decodeSelectionCursor, encodeSelectionCursor,
  externalStatusWriteSchema, offerIdSchema, selectionWriteSchema,
  type ExternalStatusWrite,
} from "./offer-contract";

loadEnvConfig(process.cwd());

type SelectionMarker = { jobId: string; selectionVersion: number; selectionState: "selected" | "cleared"; externalStatus: string | null };

async function listLocalSelectedMarkers(): Promise<SelectionMarker[]> {
  const state = await readLocalCatalog();
  if (!state) return [];
  const statusByJob = new Map(state.externalStatuses.map((status) => [status.jobId, status.status]));
  return state.selections.map((selection) => ({
    jobId: selection.jobId,
    selectionVersion: selection.version,
    selectionState: selection.selectionState,
    externalStatus: statusByJob.get(selection.jobId) ?? null,
  }));
}

async function writeLocalSelection(input: z.infer<typeof selectionWriteSchema>) {
  let receipt: { jobId: string; selectionState: "selected" | "cleared"; selectionVersion: number; updatedAt: string; replayed: boolean } | undefined;
  await updateLocalCatalog((state) => {
    if (!state.jobs.some((job) => job.id === input.jobId)) throw new CatalogError("OFFER_NOT_FOUND", "Oferta no encontrada");
    const current = state.selections.find((selection) => selection.jobId === input.jobId);
    if (current?.lastIdempotencyKey === input.idempotencyKey) {
      if (current.selectionState !== input.selectionState || current.version - 1 !== input.expectedVersion) {
        throw new CatalogError("CONFLICT", "Conflicto de version o idempotencia");
      }
      receipt = { jobId: input.jobId, selectionState: current.selectionState, selectionVersion: current.version, updatedAt: current.updatedAt, replayed: true };
      return state;
    }
    if ((current?.version ?? 0) !== input.expectedVersion) throw new CatalogError("CONFLICT", "Conflicto de version o idempotencia");
    const now = new Date().toISOString();
    const next = {
      jobId: input.jobId,
      selectionState: input.selectionState,
      selectedAt: input.selectionState === "selected" ? current?.selectedAt ?? now : current?.selectedAt ?? null,
      updatedAt: now,
      version: (current?.version ?? 0) + 1,
      lastIdempotencyKey: input.idempotencyKey,
    };
    receipt = { jobId: next.jobId, selectionState: next.selectionState, selectionVersion: next.version, updatedAt: next.updatedAt, replayed: false };
    return { ...state, selections: [...state.selections.filter((selection) => selection.jobId !== input.jobId), next] };
  });
  if (!receipt) throw new CatalogError("PERSISTENCE_FAILURE", "No se pudo confirmar la seleccion");
  return { version: 1 as const, origin: "local" as const, ...receipt };
}

async function writeLocalExternalStatus(input: ExternalStatusWrite) {
  let receipt: { jobId: string; externalStatus: ExternalStatusWrite["externalStatus"]; statusVersion: number; evidenceSource: ExternalStatusWrite["evidenceSource"]; evidenceRef: string; observedAt: string; replayed: boolean } | undefined;
  await updateLocalCatalog((state) => {
    if (!state.jobs.some((job) => job.id === input.jobId)) throw new CatalogError("OFFER_NOT_FOUND", "Oferta no encontrada");
    const current = state.externalStatuses.find((status) => status.jobId === input.jobId);
    if (current?.lastIdempotencyKey === input.idempotencyKey) {
      const observedAtMatches = !input.observedAt || current.observedAt === input.observedAt;
      if (current.status !== input.externalStatus || current.channel !== input.channel || current.evidenceSource !== input.evidenceSource || current.evidenceRef !== input.evidenceRef || current.attemptId !== input.attemptId || current.reasonCode !== input.reasonCode || current.version - 1 !== input.expectedVersion || !observedAtMatches) {
        throw new CatalogError("CONFLICT", "Conflicto de version o idempotencia");
      }
      receipt = { jobId: current.jobId, externalStatus: current.status as ExternalStatusWrite["externalStatus"], statusVersion: current.version, evidenceSource: current.evidenceSource as ExternalStatusWrite["evidenceSource"], evidenceRef: current.evidenceRef, observedAt: current.observedAt, replayed: true };
      return state;
    }
    if ((current?.version ?? 0) !== input.expectedVersion) throw new CatalogError("CONFLICT", "Conflicto de version o idempotencia");
    const now = input.observedAt ?? new Date().toISOString();
    const next = {
      jobId: input.jobId,
      status: input.externalStatus,
      channel: input.channel,
      evidenceSource: input.evidenceSource,
      evidenceRef: input.evidenceRef,
      attemptId: input.attemptId,
      reasonCode: input.reasonCode,
      observedAt: now,
      version: (current?.version ?? 0) + 1,
      lastIdempotencyKey: input.idempotencyKey,
    };
    receipt = { jobId: next.jobId, externalStatus: next.status, statusVersion: next.version, evidenceSource: next.evidenceSource, evidenceRef: next.evidenceRef, observedAt: next.observedAt, replayed: false };
    return { ...state, externalStatuses: [...state.externalStatuses.filter((status) => status.jobId !== input.jobId), next] };
  });
  if (!receipt) throw new CatalogError("PERSISTENCE_FAILURE", "No se pudo confirmar el estado externo");
  return { version: 1 as const, origin: "local" as const, ...receipt };
}

function localSelectedItems(state: LocalCatalogState): SelectedOfferRow[] {
  const jobs = new Map(state.jobs.map((job) => [job.id, job]));
  const sourcesByJob = new Map<string, string[]>();
  for (const link of state.sourceLinks) {
    const sources = sourcesByJob.get(link.jobId) ?? [];
    if (!sources.includes(link.source)) sources.push(link.source);
    sourcesByJob.set(link.jobId, sources);
  }
  const statuses = new Map(state.externalStatuses.map((status) => [status.jobId, status]));
  return state.selections
    .filter((selection) => selection.selectionState === "selected")
    .map((selection) => {
      const job = jobs.get(selection.jobId);
      if (!job) return null;
      const status = statuses.get(job.id);
      const sources = sourcesByJob.get(job.id) ?? [job.source];
      return {
        jobId: job.id, selectionState: "selected" as const, selectedAt: selection.selectedAt,
        updatedAt: selection.updatedAt, selectionVersion: selection.version, isActive: true,
        title: job.title, company: job.company, canonicalUrl: job.url, source: job.source,
        sources, externalStatus: status?.status ?? null, statusVersion: status?.version ?? 0,
      };
    })
    .filter((item): item is SelectedOfferRow => item !== null)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.jobId.localeCompare(b.jobId));
}

/** Returns persisted selection states and versions; cleared rows preserve re-selection versions. */
export async function listSelectedMarkers(): Promise<SelectionMarker[]> {
  return listLocalSelectedMarkers();
}

export async function writeSelection(input: unknown) {
  const parsed = selectionWriteSchema.safeParse(input);
  if (!parsed.success) throw new CatalogError("INVALID_INPUT", "Solicitud de seleccion invalida");
  return writeLocalSelection(parsed.data);
}

export async function reportExternalStatus(input: unknown) {
  const parsed = externalStatusWriteSchema.safeParse(input);
  if (!parsed.success) throw new CatalogError("INVALID_INPUT", "Reporte externo invalido");
  const value: ExternalStatusWrite = parsed.data;
  return writeLocalExternalStatus(value);
}

type SelectedOfferRow = {
  jobId: string; selectionState: "selected"; selectedAt: string | null; updatedAt: string;
  selectionVersion: number; isActive: boolean; title: string; company: string;
  canonicalUrl: string; source: string; sources: string[];
  externalStatus: string | null; statusVersion: number;
};
/** Bounded, keyset-paginated list for external operators, including inactive selected offers. */
export async function listSelectedOffers(args: { limit?: number; cursor?: string } = {}) {
  const limit = args.limit ?? 50;
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new CatalogError("INVALID_INPUT", "Limite invalido");
  const cursor = args.cursor ? decodeSelectionCursor(args.cursor) : null;
  const state = await readLocalCatalog();
  const items = localSelectedItems(state ?? { version: 1, updatedAt: new Date(0).toISOString(), jobs: [], sourceLinks: [], sourceRuns: [], savedJobIds: [], selections: [], externalStatuses: [] });
  const start = cursor ? items.findIndex((item) => item.updatedAt < cursor.at || (item.updatedAt === cursor.at && item.jobId > cursor.id)) : 0;
  const page = items.slice(start < 0 ? items.length : start, (start < 0 ? items.length : start) + limit);
  const last = page.at(-1);
  const hasNext = items.length > (start < 0 ? items.length : start) + page.length;
  const nextCursor = hasNext && last ? encodeSelectionCursor({ v: 1, state: "selected", at: last.updatedAt, id: last.jobId }) : null;
  return { version: 1 as const, origin: "local" as const, items: page, pagination: { limit, nextCursor } };
}

export async function getExternalStatus(jobId: string) {
  const id = offerIdSchema.safeParse(jobId);
  if (!id.success) throw new CatalogError("INVALID_INPUT", "Identificador invalido");
  const state = await readLocalCatalog();
  if (!state?.jobs.some((job) => job.id === id.data)) throw new CatalogError("OFFER_NOT_FOUND", "Oferta no encontrada");
  const status = state.externalStatuses.find((item) => item.jobId === id.data);
  return { version: 1 as const, origin: "local" as const, jobId: id.data, externalStatus: status?.status ?? null,
    channel: status?.channel ?? null, evidenceSource: status?.evidenceSource ?? null,
    evidenceRef: status?.evidenceRef ?? null, attemptId: status?.attemptId ?? null,
    reasonCode: status?.reasonCode ?? null, observedAt: status?.observedAt ?? null, statusVersion: status?.version ?? 0 };
}
