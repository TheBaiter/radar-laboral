import { connection } from "next/server";
import { AppShell, PageTopbar } from "@/components/app-shell";
import { ButtonLink, DataOriginNotice, EmptyState, PageFrame, PageHeader } from "@/components/ui";
import { demoDataset } from "@/lib/jobs/demo";
import { getJobsWithOrigin } from "@/lib/jobs/repository";
import { getApifyUsageSummary } from "@/lib/apify/usage";

export const instant = false;

export default async function RunsPage() {
  await connection();
  const [{ jobs, origin }, apifyUsage] = await Promise.all([getJobsWithOrigin(), getApifyUsageSummary()]);
  const showsDemoSummary = origin === "demo" || origin === "fallback";
  const reportedCost = apifyUsage.knownCostRuns ? `$${apifyUsage.totalUsd.toFixed(2)}` : "—";
  const usageLabel = apifyUsage.ledgerStatus === "invalid" ? "Registro ilegible" : apifyUsage.unknownCostRuns ? "Coste incompleto" : apifyUsage.runCount ? "Con registros" : "Sin ejecuciones";
  return <AppShell current="runs">
    <PageTopbar eyebrow="Historial" />
    <PageFrame>
      <DataOriginNotice origin={origin} />
      <PageHeader eyebrow="Historial de actualizaciones" title="Qué se actualizó." description="Cada recopilación puede registrar duración, resultados y errores por fuente cuando se ejecute con persistencia configurada." />
      <section className="surface-card floating-card mb-4 p-5 sm:p-6" aria-labelledby="apify-usage-title">
        <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="eyebrow">Control de uso</p><h2 id="apify-usage-title" className="mt-1 text-[20px] font-semibold tracking-[-.04em]">Consumo observado de Apify</h2><p className="mt-2 max-w-[620px] text-[12px] leading-5 text-[var(--ink-muted)]">Registro local de las ejecuciones que Radar pudo observar. No reemplaza la facturación de la cuenta en Apify.</p></div><span className="rounded-full bg-[var(--surface-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--ink-muted)]">{usageLabel}</span></div>
        <div className="mt-6 grid gap-3 sm:grid-cols-4"><div className="rounded-xl bg-[var(--surface-soft)] p-4"><span className="text-[11px] text-[var(--ink-muted)]">Subtotal conocido</span><strong className="mt-2 block text-[22px] tracking-[-.05em]">{reportedCost}</strong><span className="mt-1 block text-[10px] text-[var(--ink-muted)]">USD · {apifyUsage.knownCostRuns} con importe · {apifyUsage.unknownCostRuns} sin coste</span></div><div className="rounded-xl bg-[var(--surface-soft)] p-4"><span className="text-[11px] text-[var(--ink-muted)]">Unidades de cómputo</span><strong className="mt-2 block text-[22px] tracking-[-.05em]">{apifyUsage.totalComputeUnits.toFixed(3)}</strong><span className="mt-1 block text-[10px] text-[var(--ink-muted)]">CU observadas</span></div><div className="rounded-xl bg-[var(--surface-soft)] p-4"><span className="text-[11px] text-[var(--ink-muted)]">Ejecuciones</span><strong className="mt-2 block text-[22px] tracking-[-.05em]">{apifyUsage.runCount}</strong><span className="mt-1 block text-[10px] text-[var(--ink-muted)]">{apifyUsage.successfulRuns} correctas · {apifyUsage.failedRuns} con fallo</span></div><div className="rounded-xl bg-[var(--surface-soft)] p-4"><span className="text-[11px] text-[var(--ink-muted)]">Transferencia externa</span><strong className="mt-2 block text-[22px] tracking-[-.05em]">{apifyUsage.totalExternalTransferGbytes.toFixed(3)}</strong><span className="mt-1 block text-[10px] text-[var(--ink-muted)]">GB · escrituras de dataset {apifyUsage.totalDatasetWrites}</span></div></div>
        <p className="mt-4 text-[11px] text-[var(--ink-muted)]">Última observación: {apifyUsage.lastRunAt?.slice(0, 10) ?? "—"}. Apify devuelve el coste según la tarifa vigente al consultar la ejecución; guardamos ese valor como referencia local. No se registran tokens de modelos en este ledger.</p>
      </section>
      {showsDemoSummary ? <section id="demo" className="surface-card floating-card p-5 sm:p-6" aria-labelledby="demo-run-title">
        <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="eyebrow">Último conjunto procesado</p><h2 id="demo-run-title" className="mt-1 text-[20px] font-semibold tracking-[-.04em]">Conjunto actual disponible</h2><p className="mt-2 max-w-[620px] text-[12px] leading-5 text-[var(--ink-muted)]">Es el resultado procesado que la home está mostrando ahora. No es una ejecución persistida en Supabase.</p></div><span className="rounded-full bg-[var(--signal-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--signal-dark)]">{origin === "fallback" ? "Respaldo activo" : "Validado"}</span></div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-[var(--surface-soft)] p-4"><span className="text-[11px] text-[var(--ink-muted)]">Ofertas</span><strong className="mt-2 block text-[22px] tracking-[-.05em]">{jobs.length}</strong></div><div className="rounded-xl bg-[var(--surface-soft)] p-4"><span className="text-[11px] text-[var(--ink-muted)]">Fuentes</span><strong className="mt-2 block text-[22px] tracking-[-.05em]">{new Set(jobs.map((job) => job.source)).size}</strong></div><div className="rounded-xl bg-[var(--surface-soft)] p-4"><span className="text-[11px] text-[var(--ink-muted)]">Generado</span><strong className="mt-2 block text-[14px] tracking-[-.02em]">{demoDataset.generatedAt.slice(0, 10)}</strong></div></div>
        <div className="mt-5 border-t border-[var(--line)] pt-5"><p className="text-[11px] font-bold text-[var(--foreground)]">Actualizar con un lote procesado por un agente</p><code className="mt-2 block overflow-x-auto rounded-xl bg-[#193936] px-4 py-3 text-[11px] text-[#d9f0e9]">npm run agent:ingest -- ruta/al/lote.processed.json</code><p className="mt-2 text-[11px] text-[var(--ink-muted)]">Valida el JSON, descarta registros inválidos, deduplica y actualiza la proyección local. Supabase solo recibe datos si está configurado.</p></div>
      </section> : <EmptyState title="Todavía no hay ejecuciones registradas" description="El historial se conectará a la tabla source_runs cuando Supabase esté configurado. La vista no inventa resultados de producción." action={<ButtonLink href="/settings#fuentes">Abrir configuración</ButtonLink>} />}
    </PageFrame>
  </AppShell>;
}
