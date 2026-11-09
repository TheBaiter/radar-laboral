import Link from "next/link";
import type { ReactNode } from "react";

type Section = "dashboard" | "jobs" | "saved" | "providers" | "runs" | "settings";

const navigation: Array<{ id: Section; label: string; href: string; glyph: string }> = [
  { id: "dashboard", label: "Resumen", href: "/", glyph: "◒" },
  { id: "jobs", label: "Explorar empleos", href: "/jobs", glyph: "⌕" },
  { id: "saved", label: "Guardados", href: "/jobs?view=saved", glyph: "☆" },
  { id: "providers", label: "Proveedores", href: "/providers", glyph: "◌" },
  { id: "runs", label: "Ejecuciones", href: "/runs", glyph: "↻" },
];

export function AppShell({ children, current }: { children: ReactNode; current: Section }) {
  return (
    <div className="app-shell flex text-[var(--foreground)]">
      <aside className="sidebar flex shrink-0 flex-col px-3 py-5">
        <Link href="/" className="sidebar-brand mb-10 flex items-center gap-3 px-3" aria-label="Ir al resumen de Radar Laboral">
          <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-[var(--signal)] text-white shadow-[0_8px_18px_rgba(13,129,118,.24)]">
            <span className="absolute h-5 w-5 rounded-full border border-white/70" />
            <span className="absolute h-2 w-2 rounded-full bg-[var(--warm)]" />
            <span className="radar-sweep absolute bottom-1/2 left-1/2 h-3.5 w-px origin-bottom bg-white/80" />
          </span>
          <span className="sidebar-label leading-tight">
            <span className="block text-[13px] font-semibold tracking-[-0.02em]">Radar</span>
            <span className="block text-[11px] text-[var(--ink-muted)]">Laboral</span>
          </span>
        </Link>

        <p className="sidebar-label mb-2 px-3 text-[10px] font-semibold uppercase tracking-[.16em] text-[var(--ink-muted)]">Espacio de trabajo</p>
        <nav aria-label="Navegación principal" className="flex flex-col gap-1">
          {navigation.map((item) => {
            const active = current === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition-colors ${
                  active ? "bg-[var(--signal-soft)] font-semibold text-[var(--signal-dark)]" : "text-[var(--ink-muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--foreground)]"
                }`}
              >
                <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg text-[16px] ${active ? "bg-white/75" : "bg-transparent"}`} aria-hidden="true">{item.glyph}</span>
                <span className="sidebar-label">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto">
          <Link href="/settings" className={`mb-5 flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] ${current === "settings" ? "bg-[var(--surface-soft)] font-semibold" : "text-[var(--ink-muted)] hover:bg-[var(--surface-soft)]"}`}>
            <span className="grid h-6 w-6 place-items-center text-[16px]" aria-hidden="true">⚙</span>
            <span className="sidebar-label">Configuración</span>
          </Link>
          <div className="flex items-center gap-3 border-t border-[var(--line)] px-3 pt-4">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#e8c6a5] text-[11px] font-semibold text-[#543723]">LM</span>
            <span className="sidebar-label min-w-0 leading-tight"><span className="block truncate text-[12px] font-semibold">Lucía M.</span><span className="block truncate text-[11px] text-[var(--ink-muted)]">Perfil activo</span></span>
            <span className="sidebar-label ml-auto h-1.5 w-1.5 rounded-full bg-[#51b98d]" aria-label="Perfil activo" />
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}

export function PageTopbar({ eyebrow, action }: { eyebrow: string; action?: ReactNode }) {
  return (
    <header className="flex items-center justify-between border-b border-[var(--line)] bg-white/70 px-5 py-4 backdrop-blur sm:px-8">
      <p className="text-[12px] text-[var(--ink-muted)]"><span className="mr-2 text-[var(--signal)]">Radar</span><span className="mr-2 text-[#b7c5c1]">/</span>{eyebrow}</p>
      <div className="flex items-center gap-3">{action}<button className="grid h-8 w-8 place-items-center rounded-lg border border-[var(--line)] bg-white text-[15px] text-[var(--ink-muted)] hover:border-[var(--signal)] hover:text-[var(--signal)]" aria-label="Abrir ayuda">?</button><span className="h-7 w-px bg-[var(--line)]" /><span className="text-[11px] font-medium text-[var(--ink-muted)]">09 NOV 2026</span></div>
    </header>
  );
}
