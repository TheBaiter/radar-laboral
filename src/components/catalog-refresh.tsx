"use client";

import { useEffect, useTransition } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/tooltip";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";

/** Refresh server data without remounting filters. Reconnects also cover missed writes. */
export function CatalogRefresh({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    const events = new EventSource("/api/catalog/events");
    const refresh = () => router.refresh();
    events.onmessage = refresh;
    window.addEventListener("focus", refresh);
    return () => {
      events.close();
      window.removeEventListener("focus", refresh);
    };
  }, [router]);
  return <Tooltip>
    <TooltipTrigger asChild>
      <button type="button" className="refresh" disabled={pending} aria-busy={pending}
        aria-label="Actualizar catálogo" onClick={() => startTransition(() => router.refresh())}>
        {children}
      </button>
    </TooltipTrigger>
    <TooltipContent>Actualizar catálogo</TooltipContent>
  </Tooltip>;
}
