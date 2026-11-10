"use client";

import type { Job } from "@/lib/jobs/types";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/tooltip";
import { updateSavedJob, useSavedJobIds } from "./local-preferences";
import { notifyError } from "./notifications";
import { Icon } from "./ui";

export function SaveJobButton({ job, compact = false }: { job: Job; compact?: boolean }) {
  const savedIds = useSavedJobIds();
  const saved = savedIds.includes(job.id);

  function toggleSaved() {
    if (!updateSavedJob(job.id, !saved)) notifyError("No se pudo actualizar esta oferta en este navegador.");
  }

  const button = <button type="button" onClick={toggleSaved} aria-pressed={saved} aria-label={saved ? `Quitar ${job.title} de guardados` : `Guardar ${job.title}`} className={`save-button ${compact ? "save-button-compact" : ""} ${saved ? "save-button-active" : ""}`}>
    <Icon name="bookmark" size={compact ? 15 : 17} />
    {!compact && <span>{saved ? "Guardado" : "Guardar"}</span>}
    <span className="sr-only">{saved ? "Oferta guardada en este navegador" : "Oferta no guardada"}</span>
  </button>;

  if (!compact) return button;
  return <Tooltip><TooltipTrigger asChild>{button}</TooltipTrigger><TooltipContent>{saved ? "Quitar de guardados" : "Guardar oferta"}</TooltipContent></Tooltip>;
}
