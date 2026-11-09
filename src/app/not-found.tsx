import Link from "next/link";
import { AppShell, PageTopbar } from "@/components/app-shell";
import { PageFrame } from "@/components/ui";

export default function NotFound() {
  return <AppShell current="jobs"><PageTopbar eyebrow="No encontrada" /><PageFrame><div className="empty-state"><p className="eyebrow">Radar Laboral</p><h1 className="mt-3 text-[24px] font-semibold tracking-[-.04em]">No encontramos esa oferta.</h1><p className="mt-2 max-w-[420px] text-[12px] leading-5 text-[var(--ink-muted)]">Puede haber sido retirada o el enlace ya no es válido.</p><Link href="/jobs" className="button-link mt-5">Volver al explorador</Link></div></PageFrame></AppShell>;
}
