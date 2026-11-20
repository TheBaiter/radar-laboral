"use client";

import { useState } from "react";
import type { Job } from "@/lib/jobs/types";
import { notifyError } from "./notifications";
import { persistSelection, useSelectedOffers } from "./selected-offers-client";
import { Icon } from "./ui";

/** Catalog selection marker, distinct from the existing saved bookmark. */
export function SelectOfferButton({ job, compact = false }: { job: Job; compact?: boolean }) {
  const snapshot = useSelectedOffers();
  const selected = snapshot.ids.includes(job.id);
  const [pending, setPending] = useState(false);
  const usable = snapshot.status === "ready" && !job.isFixture;
  async function toggle() {
    if (!usable || pending) return;
    setPending(true);
    try { await persistSelection(job.id, !selected, snapshot.versions[job.id] ?? 0); }
    catch (error) { notifyError(error instanceof Error ? error.message : "No se pudo actualizar la selección"); }
    finally { setPending(false); }
  }
  const label = selected ? "Quitar de seleccionadas" : "Seleccionar para revisar";
  return <span className="inline-flex flex-wrap items-center gap-2">
    <button type="button" disabled={!usable || pending} aria-busy={pending} aria-pressed={selected}
      aria-label={label + ": " + job.title} onClick={() => { void toggle(); }}
      className={`button-link button-link-secondary !min-h-[38px] !px-3 !py-2 !text-[11px] ${selected ? "!border-[var(--signal-dark)]" : ""}`}>
      <Icon name={selected ? "check" : "plus"} size={15}/>
      {selected ? "Seleccionada" : compact ? "Seleccionar" : "Seleccionar para revisar"}
    </button>
    {snapshot.status !== "ready" && <span className={`${compact ? "basis-full" : ""} text-[11px] text-[var(--ink-muted)]`}>
      {snapshot.status === "loading" ? "Cargando selecciones…" : snapshot.status === "unavailable" ? "Archivo local no disponible" : "Selecciones no disponibles"}
    </span>}
  </span>;
}
