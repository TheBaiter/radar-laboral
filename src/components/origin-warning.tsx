"use client";

import { useEffect } from "react";
import type { DataOrigin } from "@/lib/jobs/types";
import { notifyWarningOnce } from "./notifications";

const originWarningMessages: Partial<Record<DataOrigin, string>> = {
  demo: "Modo demo activo: las oportunidades visibles provienen del snapshot local; no es una ejecución persistida en Supabase.",
  fallback: "Supabase no respondió: mostramos el snapshot demo para no ocultar el estado de la vista.",
};

/** Announces a non-Supabase data origin once while retaining the inline provenance notice. */
export function OriginWarning({ origin }: { origin: DataOrigin }) {
  useEffect(() => {
    const message = originWarningMessages[origin];
    if (message) notifyWarningOnce(`data-origin:${origin}`, message);
  }, [origin]);

  return null;
}
