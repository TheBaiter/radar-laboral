"use client";

import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";

/** Refresh server data without remounting filters. Reconnects also cover missed writes. */
export function CatalogRefresh() {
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
  return <button type="button" className="filter-chip" disabled={pending}
    onClick={() => startTransition(() => router.refresh())}>
    {pending ? "Actualizando…" : "Actualizar catálogo"}
  </button>;
}
