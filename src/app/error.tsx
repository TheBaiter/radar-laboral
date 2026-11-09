"use client";

import { useEffect } from "react";
import { ButtonLink } from "@/components/ui";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <main className="grid min-h-screen place-items-center bg-[var(--background)] p-6"><div className="empty-state max-w-[520px]"><p className="eyebrow">Radar Laboral</p><h1 className="mt-3 text-[24px] font-semibold tracking-[-.04em]">No pudimos cargar esta vista.</h1><p className="mt-2 text-[12px] leading-5 text-[var(--ink-muted)]">Reintentá la carga o volvé al resumen. Si persiste, revisá la configuración de Supabase.</p><div className="mt-5 flex flex-wrap justify-center gap-3"><button type="button" onClick={() => reset()} className="button-link">Reintentar</button><ButtonLink href="/">Ir al resumen</ButtonLink></div></div></main>;
}
