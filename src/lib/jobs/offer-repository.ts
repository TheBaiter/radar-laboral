import nextEnv from "@next/env";
import { getSupabaseAdminClient } from "../supabase/admin";
import {
  CatalogError, decodeSelectionCursor, encodeSelectionCursor,
  externalStatusReceiptSchema, externalStatusWriteSchema, mapCatalogError,
  offerIdSchema, selectionReceiptSchema, selectionWriteSchema,
  type ExternalStatusWrite,
} from "./offer-contract";

nextEnv.loadEnvConfig(process.cwd());

/** Private local catalog boundary: no demo or browser storage may masquerade as Supabase. */
export function requireRealCatalog() {
  if (process.env.RADAR_DATA_MODE !== "supabase" || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new CatalogError("PERSISTENCE_UNAVAILABLE", "Supabase no esta configurado en modo real");
  }
  const client = getSupabaseAdminClient();
  if (!client) throw new CatalogError("PERSISTENCE_UNAVAILABLE", "No hay cliente de Supabase");
  return client;
}

type SelectionMarker = { jobId: string; selectionVersion: number; selectionState: "selected" | "cleared"; externalStatus: string | null };

/** Returns persisted selection states and versions; cleared rows preserve re-selection versions. */
export async function listSelectedMarkers(): Promise<SelectionMarker[]> {
  const client = requireRealCatalog();
  const results: SelectionMarker[] = [];
  for (let from = 0; ; from += 500) {
    const { data, error } = await client.from("offer_selections").select("job_id,version,selection_state")
      .order("job_id").range(from, from + 499);
    if (error) throw mapCatalogError(error);
    for (const item of data ?? []) results.push({ jobId: String(item.job_id), selectionVersion: Number(item.version), selectionState: item.selection_state as "selected" | "cleared", externalStatus: null });
    if (!data || data.length < 500) break;
  }
  for (let from = 0; from < results.length; from += 100) {
    const batch = results.slice(from, from + 100);
    const { data, error } = await client.from("offer_external_status")
      .select("job_id,status").in("job_id", batch.map((item) => item.jobId));
    if (error) throw mapCatalogError(error);
    const byId = new Map((data ?? []).map((row) => [String(row.job_id), String(row.status)]));
    for (const item of batch) item.externalStatus = byId.get(item.jobId) ?? null;
  }
  return results;
}

export async function writeSelection(input: unknown) {
  const parsed = selectionWriteSchema.safeParse(input);
  if (!parsed.success) throw new CatalogError("INVALID_INPUT", "Solicitud de seleccion invalida");
  const client = requireRealCatalog();
  const { data, error } = await client.rpc("catalog_set_selection", {
    p_job_id: parsed.data.jobId,
    p_state: parsed.data.selectionState,
    p_expected_version: parsed.data.expectedVersion,
    p_idempotency_key: parsed.data.idempotencyKey,
  });
  if (error) throw mapCatalogError(error);
  const receipt = selectionReceiptSchema.safeParse(data);
  if (!receipt.success) throw new CatalogError("PERSISTENCE_FAILURE", "Respuesta de seleccion no valida");
  return { version: 1 as const, origin: "supabase" as const, ...receipt.data };
}

export async function reportExternalStatus(input: unknown) {
  const parsed = externalStatusWriteSchema.safeParse(input);
  if (!parsed.success) throw new CatalogError("INVALID_INPUT", "Reporte externo invalido");
  const value: ExternalStatusWrite = parsed.data;
  const client = requireRealCatalog();
  const { data, error } = await client.rpc("catalog_report_external_status", {
    p_job_id: value.jobId, p_status: value.externalStatus, p_channel: value.channel,
    p_attempt_id: value.attemptId, p_evidence_source: value.evidenceSource,
    p_evidence_ref: value.evidenceRef, p_reason_code: value.reasonCode,
    p_observed_at: value.observedAt ?? null, p_expected_version: value.expectedVersion,
    p_idempotency_key: value.idempotencyKey,
  });
  if (error) throw mapCatalogError(error);
  const receipt = externalStatusReceiptSchema.safeParse(data);
  if (!receipt.success) throw new CatalogError("PERSISTENCE_FAILURE", "Respuesta de reporte no valida");
  return { version: 1 as const, origin: "supabase" as const, ...receipt.data };
}

type SelectedOfferRow = {
  jobId: string; selectionState: "selected"; selectedAt: string | null; updatedAt: string;
  selectionVersion: number; isActive: boolean; title: string; company: string;
  canonicalUrl: string; source: string; sources: string[];
  externalStatus: string | null; statusVersion: number;
};
function parseRelatedJob(value: unknown): Record<string, unknown> {
  const row = Array.isArray(value) ? value[0] : value;
  if (!row || typeof row !== "object") throw new CatalogError("PERSISTENCE_FAILURE", "Oferta vinculada no valida");
  return row as Record<string, unknown>;
}

/** Bounded, keyset-paginated list for external operators, including inactive selected offers. */
export async function listSelectedOffers(args: { limit?: number; cursor?: string } = {}) {
  const limit = args.limit ?? 50;
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new CatalogError("INVALID_INPUT", "Limite invalido");
  const cursor = args.cursor ? decodeSelectionCursor(args.cursor) : null;
  const client = requireRealCatalog();
  let query = client.from("offer_selections")
    .select("job_id,selection_state,selected_at,updated_at,version,jobs!inner(id,title,company_name,canonical_url,is_active,source)")
    .eq("selection_state", "selected")
    .order("updated_at", { ascending: false })
    .order("job_id", { ascending: true }).limit(limit + 1);
  if (cursor) {
    // Cursor values are validated ISO timestamps/UUIDs, not untrusted PostgREST syntax.
    query = query.or(`updated_at.lt.${cursor.at},and(updated_at.eq.${cursor.at},job_id.gt.${cursor.id})`);
  }
  const { data, error } = await query;
  if (error) throw mapCatalogError(error);
  const page = (data ?? []).slice(0, limit);
  const jobIds = page.map((item) => String(item.job_id));
  const sourceByJob = new Map<string, string[]>();
  const statusByJob = new Map<string, { status: string; version: number }>();
  if (jobIds.length) {
    const [sources, statuses] = await Promise.all([
      client.from("job_sources").select("job_id,sources(slug)").in("job_id", jobIds),
      client.from("offer_external_status").select("job_id,status,version").in("job_id", jobIds),
    ]);
    if (sources.error || statuses.error) throw mapCatalogError(sources.error ?? statuses.error);
    for (const row of sources.data ?? []) {
      const value = parseRelatedJob(row.sources);
      const id = String(row.job_id);
      const source = String(value.slug ?? "");
      const all = sourceByJob.get(id) ?? [];
      if (source && !all.includes(source)) all.push(source);
      sourceByJob.set(id, all);
    }
    for (const row of statuses.data ?? []) {
      statusByJob.set(String(row.job_id), { status: String(row.status), version: Number(row.version) });
    }
  }
  const items: SelectedOfferRow[] = page.map((row) => {
    const job = parseRelatedJob(row.jobs);
    const id = String(row.job_id);
    const primarySource = String(job.source ?? "unknown");
    return {
      jobId: id, selectionState: "selected", selectedAt: row.selected_at,
      updatedAt: String(row.updated_at), selectionVersion: Number(row.version),
      isActive: job.is_active === true, title: String(job.title),
      company: String(job.company_name), canonicalUrl: String(job.canonical_url),
      source: primarySource, sources: sourceByJob.get(id)?.length ? sourceByJob.get(id)! : [primarySource],
      externalStatus: statusByJob.get(id)?.status ?? null, statusVersion: statusByJob.get(id)?.version ?? 0,
    };
  });
  const last = page.at(-1);
  const nextCursor = (data?.length ?? 0) > limit && last
    ? encodeSelectionCursor({ v: 1, state: "selected", at: String(last.updated_at), id: String(last.job_id) })
    : null;
  return { version: 1 as const, origin: "supabase" as const, items, pagination: { limit, nextCursor } };
}

export async function getExternalStatus(jobId: string) {
  const id = offerIdSchema.safeParse(jobId);
  if (!id.success) throw new CatalogError("INVALID_INPUT", "Identificador invalido");
  const client = requireRealCatalog();
  const { data: job, error: jobError } = await client.from("jobs").select("id").eq("id", id.data).maybeSingle();
  if (jobError) throw mapCatalogError(jobError);
  if (!job) throw new CatalogError("OFFER_NOT_FOUND", "Oferta no encontrada");
  const { data, error } = await client.from("offer_external_status")
    .select("status,channel,evidence_source,evidence_ref,attempt_id,reason_code,observed_at,version")
    .eq("job_id", id.data).maybeSingle();
  if (error) throw mapCatalogError(error);
  return { version: 1 as const, origin: "supabase" as const, jobId: id.data, externalStatus: data?.status ?? null,
    channel: data?.channel ?? null, evidenceSource: data?.evidence_source ?? null,
    evidenceRef: data?.evidence_ref ?? null, attemptId: data?.attempt_id ?? null,
    reasonCode: data?.reason_code ?? null, observedAt: data?.observed_at ?? null, statusVersion: data?.version ?? 0 };
}
