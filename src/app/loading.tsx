import { PageTopbar } from "@/components/app-shell";
import { PageFrame } from "@/components/ui";

export default function Loading() {
  return <><PageTopbar eyebrow="Cargando" /><PageFrame><div className="surface-card min-h-[320px] animate-pulse bg-white/70" aria-label="Cargando contenido" /></PageFrame></>;
}
