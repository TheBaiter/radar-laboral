import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { PageFrame } from "@/components/ui";

export default function NotFound() {
  return <AppShell><PageFrame><div className="empty-state"><h1 className="mt-3 text-[24px] font-semibold tracking-[-.04em]">Esta oferta ya no está disponible.</h1><p className="mt-2 max-w-[420px] text-[12px] leading-5 text-[var(--ink-muted)]">La oferta no figura entre las activas o el enlace es incorrecto.</p><Link href="/jobs" className="button-link mt-5">Ver ofertas</Link></div></PageFrame></AppShell>;
}
