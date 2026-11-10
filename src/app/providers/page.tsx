import { AppShell, PageTopbar } from "@/components/app-shell";
import { DataOriginNotice, Icon, PageFrame, PageHeader } from "@/components/ui";
import { connectorCatalog } from "@/lib/connectors/catalog";
import { getApifyConfig } from "@/lib/apify/config";
import { getJobsWithOrigin } from "@/lib/jobs/repository";

export default async function ProvidersPage() {
  const { origin } = await getJobsWithOrigin();
  let apifyReady = false;
  let apifyDescription = "Permanece deshabilitado por defecto. Configurá credenciales, allowlist y presupuesto en .env.local para habilitarlo.";
  try {
    apifyReady = getApifyConfig().runMode === "live";
    if (apifyReady) apifyDescription = "Listo para una ejecución acotada por tope individual y presupuesto acumulado.";
  } catch {
    apifyDescription = "Configuración incompleta: la ejecución queda bloqueada hasta completar las barreras de gasto.";
  }
  return <AppShell current="providers">
    <PageTopbar eyebrow="Proveedores" />
    <PageFrame>
      <DataOriginNotice origin={origin} />
      <PageHeader eyebrow="Fuentes conectadas" title="El radar, fuente por fuente." description="Cada conector tiene límites y reglas propias. Los fallos se aíslan para que una fuente no detenga a las demás." />
      <div className="grid gap-3 md:grid-cols-2">{connectorCatalog.map((connector) => {
        const isApify = connector.id === "apify";
        const disabled = isApify ? !apifyReady : false;
        const statusLabel = isApify ? (apifyReady ? "Listo" : "Deshabilitado") : "Preparado";
        const description = isApify ? apifyDescription : connector.description;
        return <article key={connector.id} className="surface-card min-w-0 p-5">
          <div className="flex items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--surface-soft)] text-[12px] font-bold text-[var(--signal-dark)]">{connector.label.slice(0, 2).toUpperCase()}</span><div className="min-w-0"><h2 className="truncate text-[14px] font-semibold">{connector.label}</h2><p className="mt-1 truncate text-[11px] text-[var(--ink-muted)]">{connector.endpoint}</p></div></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${disabled ? "bg-[#f5e9e9] text-[#a25454]" : "bg-[var(--signal-soft)] text-[var(--signal-dark)]"}`}>{statusLabel}</span></div>
          <p className="mt-5 text-[12px] leading-5 text-[var(--ink-muted)]">{description}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">{connector.capabilities.map((capability) => <span key={capability} className="rounded-md bg-[var(--surface-soft)] px-2 py-1 text-[10px] text-[var(--ink-muted)]">{capability}</span>)}</div>
          <p className="mt-5 flex items-center gap-1.5 text-[11px] font-bold text-[var(--ink-muted)]"><span className={`h-1.5 w-1.5 rounded-full ${disabled ? "bg-[#c27b7b]" : "bg-[#51b98d]"}`} />{disabled ? "Sin ejecuciones" : "Disponible para el colector local"}<Icon name={disabled ? "database" : "check"} size={13} /></p>
        </article>;
      })}</div>
    </PageFrame>
  </AppShell>;
}
