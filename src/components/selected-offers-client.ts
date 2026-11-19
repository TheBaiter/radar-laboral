"use client";

import { useEffect, useSyncExternalStore } from "react";

type SelectedSnapshot = {
  status: "loading" | "ready" | "unavailable" | "error";
  versions: Record<string, number>;
  ids: string[];
  statuses: Record<string, string>;
};
export type SelectedViewState = "loading" | "unavailable" | "error" | "empty" | "ready";
const initial: SelectedSnapshot = { status: "loading", versions: {}, ids: [], statuses: {} };
let state = initial;
let fetched = false;
const listeners = new Set<() => void>();
function emit(next: SelectedSnapshot) {
  state = next;
  listeners.forEach((listener) => listener());
}
function onWindowFocus() { void refreshSelectedOffers(); }
function subscribe(listener: () => void) {
  if (listeners.size === 0 && typeof window !== "undefined") window.addEventListener("focus", onWindowFocus);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== "undefined") window.removeEventListener("focus", onWindowFocus);
  };
}
function getSnapshot() { return state; }
function serverSnapshot() { return initial; }

/** Derives the selected-offer result state without treating loading/error as an empty result. */
export function getSelectedViewState(snapshot: SelectedSnapshot): SelectedViewState {
  if (snapshot.status === "loading") return "loading";
  if (snapshot.status === "unavailable") return "unavailable";
  if (snapshot.status === "error") return "error";
  return snapshot.ids.length ? "ready" : "empty";
}

/** Keeps the selected tab label truthful while its remote projection is unavailable or loading. */
export function getSelectedTabLabel(snapshot: Pick<SelectedSnapshot, "status" | "ids">): string {
  if (snapshot.status === "loading") return "Seleccionadas (cargando…)";
  if (snapshot.status !== "ready") return "Seleccionadas";
  return `Seleccionadas (${snapshot.ids.length})`;
}

/** Keeps the explorer result counter from presenting an unverified zero while selection state is remote. */
export function getSelectedResultCountLabel(snapshot: Pick<SelectedSnapshot, "status">, visibleCount: number): string {
  if (snapshot.status === "loading") return "Consultando…";
  if (snapshot.status === "unavailable" || snapshot.status === "error") return "No disponible";
  return `${visibleCount} ${visibleCount === 1 ? "oportunidad" : "oportunidades"}`;
}

/** Remote-only selection projection: failure never falls back to saved/localStorage markers. */
export async function refreshSelectedOffers() {
  if (typeof window === "undefined") return;
  fetched = true;
  try {
    const response = await fetch("/api/offer-selections", { cache: "no-store", headers: { accept: "application/json" } });
    if (!response.ok) throw new Error(response.status === 503 ? "unavailable" : "failed");
    const body = await response.json() as { origin?: string; items?: Array<{ jobId: string; selectionVersion: number; selectionState: string; externalStatus?: string | null }> };
    if (body.origin !== "supabase" || !Array.isArray(body.items)) throw new Error("unavailable");
    const versions: Record<string, number> = {};
    const ids: string[] = [];
    const statuses: Record<string, string> = {};
    for (const item of body.items) if (typeof item.jobId === "string" && Number.isSafeInteger(item.selectionVersion)) {
      versions[item.jobId] = item.selectionVersion;
      if (item.selectionState === "selected") {
        ids.push(item.jobId);
        if (typeof item.externalStatus === "string") statuses[item.jobId] = item.externalStatus;
      }
    }
    emit({ status: "ready", versions, ids, statuses });
  } catch (error) {
    emit({ status: error instanceof Error && error.message === "unavailable" ? "unavailable" : "error", versions: {}, ids: [], statuses: {} });
  }
}

export function useSelectedOffers() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, serverSnapshot);
  useEffect(() => { if (!fetched) void refreshSelectedOffers(); }, []);
  return snapshot;
}

/** One explicit remote selection write, using the last persisted version. */
export async function persistSelection(jobId: string, selected: boolean, expectedVersion: number) {
  const response = await fetch("/api/offer-selections", {
    method: "PUT", headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      jobId, selectionState: selected ? "selected" : "cleared",
      expectedVersion, idempotencyKey: crypto.randomUUID(),
    }),
  });
  if (!response.ok) {
    await refreshSelectedOffers();
    throw new Error(response.status === 409 ? "La selección cambió en otra operación. Revisá su estado e intentá nuevamente." : "No se pudo persistir la selección.");
  }
  const body = await response.json() as { origin?: string; selectionVersion?: number };
  if (body.origin !== "supabase" || !Number.isSafeInteger(body.selectionVersion)) {
    await refreshSelectedOffers();
    throw new Error("La persistencia no confirmó la selección.");
  }
  const versions = { ...state.versions, [jobId]: body.selectionVersion! };
  const ids = new Set(state.ids);
  if (selected) ids.add(jobId); else ids.delete(jobId);
  emit({ status: "ready", versions, ids: [...ids], statuses: state.statuses });
}
