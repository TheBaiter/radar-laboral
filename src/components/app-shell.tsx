import Link from "next/link";
import type { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/tooltip";
import { Icon, type IconName } from "./ui";

export type Section = "dashboard" | "jobs" | "saved" | "providers" | "runs" | "settings";

const navigation: Array<{ id: Exclude<Section, "settings">; label: string; href: string; icon: IconName }> = [
  { id: "dashboard", label: "Resumen", href: "/", icon: "grid" },
  { id: "jobs", label: "Explorar empleos", href: "/jobs", icon: "search" },
  { id: "saved", label: "Guardados", href: "/jobs?view=saved", icon: "bookmark" },
  { id: "providers", label: "Proveedores", href: "/providers", icon: "database" },
  { id: "runs", label: "Ejecuciones", href: "/runs", icon: "refresh" },
];

function RadarMark() {
  return <span className="radar-mark" aria-hidden="true">
    <span className="radar-mark-ring radar-mark-ring-large" />
    <span className="radar-mark-ring radar-mark-ring-small" />
    <span className="radar-mark-dot" />
    <span className="radar-sweep" />
  </span>;
}

function Brand({ compact = false }: { compact?: boolean }) {
  return <Link href="/" className={`brand ${compact ? "brand-compact" : ""}`} aria-label="Ir al resumen de Radar Laboral">
    <RadarMark />
    <span className="brand-copy"><span className="block text-[13px] font-semibold tracking-[-.02em]">Radar</span><span className="block text-[11px] text-[var(--ink-muted)]">Laboral</span></span>
  </Link>;
}

const settingsNavigation = { id: "settings" as const, label: "Configuración", href: "/settings", icon: "settings" as const };

function Navigation({ current, includeSettings = false }: { current: Section; includeSettings?: boolean }) {
  const items = includeSettings ? [...navigation, settingsNavigation] : navigation;
  return <nav aria-label="Navegación principal" className="flex flex-col gap-1">
    {items.map((item) => {
      const active = current === item.id;
      return <Link key={item.id} href={item.href} aria-current={active ? "page" : undefined} className={`nav-link ${active ? "nav-link-active" : ""}`}>
        <span className="nav-link-icon"><Icon name={item.icon} size={17} /></span>
        <span className="sidebar-label">{item.label}</span>
      </Link>;
    })}
  </nav>;
}

export function AppShell({ children, current }: { children: ReactNode; current: Section }) {
  return <div className="app-shell flex text-[var(--foreground)]">
    <aside className="sidebar flex shrink-0 flex-col px-3 py-5">
      <Brand />
      <p className="sidebar-label sidebar-section-label">Espacio de trabajo</p>
      <Navigation current={current} />
      <div className="mt-auto">
        <Link href="/settings" aria-current={current === "settings" ? "page" : undefined} className={`nav-link mb-5 ${current === "settings" ? "nav-link-active" : ""}`}>
          <span className="nav-link-icon"><Icon name="settings" size={17} /></span>
          <span className="sidebar-label">Configuración</span>
        </Link>
        <div className="sidebar-profile">
          <span className="profile-avatar">LM</span>
          <span className="sidebar-label min-w-0 leading-tight"><span className="block truncate text-[12px] font-semibold">Contexto local</span><span className="block truncate text-[11px] text-[var(--ink-muted)]">Preferencias locales</span></span>
          <span className="sidebar-label ml-auto h-1.5 w-1.5 rounded-full bg-[#51b98d]" aria-label="Contexto local activo" />
        </div>
      </div>
    </aside>
    <main className="min-w-0 flex-1">
      <div className="mobile-nav-wrap"><div className="mobile-nav-head"><Brand compact /><span className="mobile-profile-dot" aria-hidden="true" /></div><Navigation current={current} includeSettings /></div>
      <a href="#contenido-principal" className="skip-link">Saltar al contenido</a>
      <div id="contenido-principal">{children}</div>
    </main>
  </div>;
}

export function PageTopbar({ eyebrow, action }: { eyebrow: string; action?: ReactNode }) {
  return <header className="page-topbar">
    <div className="page-topbar-inner">
      <p className="page-breadcrumb"><span className="page-breadcrumb-product">Radar</span><span className="page-breadcrumb-separator">/</span>{eyebrow}</p>
      <div className="flex items-center gap-3">
        {action}
        <Tooltip><TooltipTrigger asChild><Link href="/settings" className="icon-button" aria-label="Abrir configuración local"><Icon name="help" size={16} /></Link></TooltipTrigger><TooltipContent>Configuración local</TooltipContent></Tooltip>
        <span className="topbar-divider" aria-hidden="true" />
        <span className="topbar-date">Uso local</span>
      </div>
    </div>
  </header>;
}
