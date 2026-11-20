"use client";

import { useEffect } from "react";
import type { DataOrigin } from "@/lib/jobs/types";
import { notifyWarningOnce } from "./notifications";

const originWarningMessages: Partial<Record<DataOrigin, string>> = {
  fallback: "No pudimos leer el catálogo local: mostramos el snapshot de ejemplo para no ocultar el estado de la vista.",
};

/** Escalates only unexpected fallback state while expected local provenance stays inline. */
export function OriginWarning({ origin }: { origin: DataOrigin }) {
  useEffect(() => {
    const message = originWarningMessages[origin];
    if (message) notifyWarningOnce(`data-origin:${origin}`, message);
  }, [origin]);

  return null;
}
