"use client";

import { useState } from "react";
import type { Job } from "@/lib/jobs/types";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/tooltip";
import { notifyError } from "./notifications";
import { persistSavedJob, useSavedJobState } from "./local-preferences";
import { Icon } from "./ui";

export function SaveJobButton({ job, compact = false }: { job: Job; compact?: boolean }) {
  const { ids: savedIds, mode } = useSavedJobState();
  const saved = savedIds.includes(job.id);
  const [pending, setPending] = useState(false);

  async function toggleSaved() {
    const nextSaved = !saved;
    if (pending) return;
    if (mode === "loading") {
      notifyError("El catálogo local todavía se está cargando.");
      return;
    }
    if (mode === "error") {
      notifyError("No se pudo leer el catálogo local.");
      return;
    }
    if (mode !== "remote") {
      notifyError("La persistencia local no está disponible.");
      return;
    }
    setPending(true);
    try {
      await persistSavedJob(job.id, nextSaved);
    } catch {
      notifyError("No se pudo actualizar el guardado en el archivo local.");
    } finally {
      setPending(false);
    }
  }

  const button = <button type="button" onClick={() => { void toggleSaved(); }} disabled={pending || job.isFixture} aria-busy={pending} aria-pressed={saved} aria-label={saved ? `Quitar ${job.title} de guardados` : `Guardar ${job.title}`} className={`save-button ${compact ? "save-button-compact" : ""} ${saved ? "save-button-active" : ""}`}>
    <Icon name="bookmark" size={compact ? 15 : 17} />
    {!compact && <span>{saved ? "Guardado" : "Guardar"}</span>}
    <span className="sr-only">{saved ? "Oferta guardada en el catálogo local" : "Oferta no guardada"}</span>
  </button>;

  if (!compact) return button;
  return <Tooltip><TooltipTrigger asChild>{button}</TooltipTrigger><TooltipContent>{saved ? "Quitar de guardados" : "Guardar oferta"}</TooltipContent></Tooltip>;
}
