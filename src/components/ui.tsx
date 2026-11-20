import Link from "next/link";
import type { ReactNode } from "react";
import type { DataOrigin } from "@/lib/jobs/types";
import { OriginWarning } from "./origin-warning";

export type IconName =
  | "arrow-up-right"
  | "bookmark"
  | "check"
  | "close"
  | "database"
  | "external-link"
  | "filter"
  | "grid"
  | "plus"
  | "refresh"
  | "search"
  | "settings"
  | "sliders"
  | "spark";

export function Icon({ name, size = 18, className = "" }: { name: IconName; size?: number; className?: string }) {
  const paths: Record<IconName, ReactNode> = {
    "arrow-up-right": <><path d="M5 19 19 5" /><path d="M9 5h10v10" /></>,
    bookmark: <path d="M6 4.75A1.75 1.75 0 0 1 7.75 3h8.5A1.75 1.75 0 0 1 18 4.75v15.1l-6-3.7-6 3.7V4.75Z" />,
    check: <path d="m5 12 4.2 4.2L19 6.5" />,
    close: <><path d="m6 6 12 12" /><path d="m18 6-12 12" /></>,
    database: <><ellipse cx="12" cy="5.5" rx="7" ry="3" /><path d="M5 5.5v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" /><path d="M5 11.5v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" /></>,
    "external-link": <><path d="M14 4h6v6" /><path d="m20 4-9 9" /><path d="M18 13v5.25A1.75 1.75 0 0 1 16.25 20H5.75A1.75 1.75 0 0 1 4 18.25V7.75A1.75 1.75 0 0 1 5.75 6H11" /></>,
    filter: <><path d="M4 6h16M7 12h10M10 18h4" /></>,
    grid: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    refresh: <><path d="M20 11a8 8 0 0 0-14.8-3L4 10" /><path d="M4 5v5h5" /><path d="M4 13a8 8 0 0 0 14.8 3L20 14" /><path d="M20 19v-5h-5" /></>,
    search: <><circle cx="10.75" cy="10.75" r="6.25" /><path d="m16 16 4 4" /></>,
    settings: <><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /><circle cx="12" cy="12" r="3.5" /></>,
    sliders: <><path d="M4 6h10M18 6h2M4 12h3M11 12h9M4 18h10M18 18h2" /><circle cx="16" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="16" cy="18" r="2" /></>,
    spark: <><path d="m12 3 1.4 5.6L19 10l-5.6 1.4L12 17l-1.4-5.6L5 10l5.6-1.4L12 3Z" /><path d="m19 16 .5 2.5L22 19l-2.5.5L19 22l-.5-2.5L16 19l2.5-.5L19 16Z" /></>,
  };

  return <svg aria-hidden="true" className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export function CompanyMark({ company, size = "md" }: { company: string; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "h-9 w-9 rounded-xl text-[11px]", md: "h-11 w-11 rounded-xl text-[12px]", lg: "h-14 w-14 rounded-2xl text-[15px]" };
  return <span className={`company-mark grid shrink-0 place-items-center bg-[var(--surface-soft)] font-bold text-[var(--signal-dark)] ${sizes[size]}`}>{company.slice(0, 2).toUpperCase()}</span>;
}

export function PageFrame({ children, wide = false, className = "" }: { children: ReactNode; wide?: boolean; className?: string }) {
  return <div className={`page-frame ${wide ? "page-frame-wide" : ""} ${className}`}>{children}</div>;
}

/** Keeps route loading geometry aligned with the shared shell and page frame. */
export function PageSkeleton({ label = "Cargando contenido" }: { label?: string }) {
  return <div className="space-y-3" role="status" aria-busy="true" aria-label={label}>
    <div className="surface-card h-24 animate-pulse bg-white/70" />
    <div className="surface-card h-48 animate-pulse bg-white/70" />
  </div>;
}

export function PageHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="page-header">
    <div className="min-w-0">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-2 text-[clamp(28px,4vw,42px)] font-semibold leading-[1.06] tracking-[-.055em]">{title}</h1>
      {description && <p className="mt-3 max-w-[680px] text-[13px] leading-6 text-[var(--ink-muted)]">{description}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>;
}

export function DataOriginNotice({ origin }: { origin: DataOrigin }) {
  const isFallback = origin === "fallback";
  const isDemo = origin === "demo";
  const isLocal = origin === "local";
  return <>
    <OriginWarning origin={origin} />
    {origin !== "supabase" && <aside className="mode-notice" role="status">
      <span className="mode-notice-icon"><Icon name="database" size={16} /></span>
      <div className="min-w-0 flex-1">
        <p><strong>{isFallback ? "Respaldo local." : isDemo ? "Snapshot de ejemplo." : "Archivo local."}</strong> {isFallback ? "No se pudo leer el catálogo local y mostramos el último snapshot disponible." : isDemo ? "La vista usa el lote procesado disponible en este equipo." : "La vista usa ofertas registradas en el archivo local del proyecto."}</p>
        <p className="mt-1 text-[11px] opacity-80">{isDemo ? "Una recopilación manual puede crear el catálogo local." : isLocal ? "Las ofertas y acciones del catálogo se guardan dentro de data/local/." : "Revisá el historial técnico para recuperar el estado de la vista."}</p>
      </div>
      <Link href={isDemo || isFallback ? "/runs#demo" : "/runs"} className="mode-notice-link">{isDemo || isFallback ? "Ver snapshot" : "Ver historial"}</Link>
    </aside>}
  </>;
}

export function EmptyState({ title, description, action, role }: { title: string; description: string; action?: ReactNode; role?: "status" | "alert" }) {
  return <div className="empty-state" role={role} aria-live={role === "alert" ? "assertive" : role === "status" ? "polite" : undefined}>
    <span className="empty-state-icon"><Icon name="spark" size={18} /></span>
    <h2 className="mt-4 text-[15px] font-semibold tracking-[-.02em]">{title}</h2>
    <p className="mt-2 max-w-[420px] text-[12px] leading-5 text-[var(--ink-muted)]">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>;
}

export function ButtonLink({ href, children, variant = "primary" }: { href: string; children: ReactNode; variant?: "primary" | "secondary" }) {
  return <Link href={href} className={`button-link ${variant === "secondary" ? "button-link-secondary" : ""}`}>{children}</Link>;
}
