import Link from "next/link";
import type { ReactNode } from "react";
import type { DataOrigin } from "@/lib/jobs/types";
import { DataOriginNotice } from "./ui";

/** Shared masthead. Only a successful read can show catalog content. */
export function AppShell({ children, origin }: { children?: ReactNode; origin?: DataOrigin }) {
  return <>
    <a href="#contenido-principal" className="skip-link">Saltar al contenido</a>
    <header className="masthead">
      <div className="frame flex items-center justify-between gap-6">
        <Link href="/" className="brand">
          <svg aria-hidden="true" width="34" height="34" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            <path d="M32.8 15.5A15 15 0 1 1 20.5 3.2M26.4 17a8.5 8.5 0 1 1-7.4-7.4M18 18 29 7"/>
            <circle cx="18" cy="18" r="3" fill="currentColor" stroke="none"/>
          </svg>
          Radar Laboral
        </Link>
        {origin === "local" && <DataOriginNotice origin={origin} />}
      </div>
    </header>
    <main id="contenido-principal">
      {origin && origin !== "local" && <div className="frame pt-6"><DataOriginNotice origin={origin} /></div>}
      {origin !== "fallback" && children}
    </main>
  </>;
}
