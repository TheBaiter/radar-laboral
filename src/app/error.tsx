"use client";

import { useEffect } from "react";
import { ButtonLink } from "@/components/ui";
import { notifyError } from "@/components/notifications";
import { logError } from "@/lib/logging";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    logError("app.render_error", error, { digest: error.digest });
    notifyError("No pudimos cargar esta vista. Reintentá o volvé al resumen.");
  }, [error]);
  return <main className="grid min-h-screen place-items-center bg-[var(--background)] p-6"><div className="empty-state max-w-[520px]"><p className="eyebrow">Radar Laboral</p><h1 className="mt-3 text-[24px] font-semibold tracking-[-.04em]">No pudimos cargar esta vista.</h1><p className="mt-2 text-[12px] leading-5 text-[var(--ink-muted)]">Reintentá la carga o volvé al resumen. Si persiste, revisá la configuración local y el último estado del sistema.</p><div className="mt-5 flex flex-wrap justify-center gap-3"><button type="button" onClick={() => reset()} className="button-link">Reintentar</button><ButtonLink href="/">Ir al resumen</ButtonLink></div></div></main>;
}
