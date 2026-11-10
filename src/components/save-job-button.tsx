"use client";

import { useState } from "react";
import type { Job } from "@/lib/jobs/types";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/tooltip";
import { notifyError } from "./notifications";
import { persistSavedJob, updateSavedJob, useSavedJobState } from "./local-preferences";
import { Icon } from "./ui";

export function SaveJobButton({ job, compact = false }: { job: Job; compact?: boolean }) {
  const { ids: savedIds, mode } = useSavedJobState();
  const saved = savedIds.includes(job.id);
  const [pending, setPending] = useState(false);

  async function toggleSaved() {
    const nextSaved = !saved;
    if (pending) return;
    if (mode !== "remote") {
      updateSavedJob(job.id, nextSaved);
      return;
    }
    setPending(true);
    try {
      await persistSavedJob(job.id, nextSaved);
    } catch {
      notifyError("No se pudo actualizar el guardado en Supabase.");
    } finally {
      setPending(false);
    }
  }

  const button = <button type="button" onClick={() => { void toggleSaved(); }} disabled={pending} aria-busy={pending} aria-pressed={saved} aria-label={saved ? `Quitar ${job.title} de guardados` : `Guardar ${job.title}`} className={`save-button ${compact ? "save-button-compact" : ""} ${saved ? "save-button-active" : ""}`}>
    <Icon name="bookmark" size={compact ? 15 : 17} />
    {!compact && <span>{saved ? "Guardado" : "Guardar"}</span>}
    <span className="sr-only">{saved ? "Oferta guardada en este navegador" : "Oferta no guardada"}</span>
  </button>;

  if (!compact) return button;
  return <Tooltip><TooltipTrigger asChild>{button}</TooltipTrigger><TooltipContent>{saved ? "Quitar de guardados" : "Guardar oferta"}</TooltipContent></Tooltip>;
}
