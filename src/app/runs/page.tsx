import { AppShell, PageTopbar } from "@/components/app-shell";
import { ButtonLink, DataOriginNotice, EmptyState, PageFrame, PageHeader } from "@/components/ui";
import { demoDataset } from "@/lib/jobs/demo";
import { getJobsWithOrigin } from "@/lib/jobs/repository";

export default async function RunsPage() {
  const { jobs, origin } = await getJobsWithOrigin();
  const showsDemoSummary = origin === "demo" || origin === "fallback";
  return <AppShell current="runs">
    <PageTopbar eyebrow="Ejecuciones" />
    <PageFrame>
      <DataOriginNotice origin={origin} />
      <PageHeader eyebrow="Historial" title="Qué pasó en cada pasada." description="La recopilación local registrará duración, resultados y errores por proveedor cuando se ejecute con persistencia configurada." />
      {showsDemoSummary ? <section id="demo" className="surface-card floating-card p-5 sm:p-6" aria-labelledby="demo-run-title">
        <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="eyebrow">Último lote</p><h2 id="demo-run-title" className="mt-1 text-[20px] font-semibold tracking-[-.04em]">Snapshot demo disponible</h2><p className="mt-2 max-w-[620px] text-[12px] leading-5 text-[var(--ink-muted)]">Es el resultado procesado que la home está mostrando ahora. No es una ejecución persistida en Supabase.</p></div><span className="rounded-full bg-[var(--signal-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--signal-dark)]">{origin === "fallback" ? "Respaldo activo" : "Validado"}</span></div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-[var(--surface-soft)] p-4"><span className="text-[11px] text-[var(--ink-muted)]">Ofertas</span><strong className="mt-2 block text-[22px] tracking-[-.05em]">{jobs.length}</strong></div><div className="rounded-xl bg-[var(--surface-soft)] p-4"><span className="text-[11px] text-[var(--ink-muted)]">Fuentes</span><strong className="mt-2 block text-[22px] tracking-[-.05em]">{new Set(jobs.map((job) => job.source)).size}</strong></div><div className="rounded-xl bg-[var(--surface-soft)] p-4"><span className="text-[11px] text-[var(--ink-muted)]">Generado</span><strong className="mt-2 block text-[14px] tracking-[-.02em]">{demoDataset.generatedAt.slice(0, 10)}</strong></div></div>
        <div className="mt-5 border-t border-[var(--line)] pt-5"><p className="text-[11px] font-bold text-[var(--foreground)]">Actualizar con un lote procesado por un agente</p><code className="mt-2 block overflow-x-auto rounded-xl bg-[#193936] px-4 py-3 text-[11px] text-[#d9f0e9]">npm run agent:ingest -- ruta/al/lote.processed.json</code><p className="mt-2 text-[11px] text-[var(--ink-muted)]">Valida el JSON, descarta registros inválidos, deduplica y actualiza la proyección local. Supabase solo recibe datos si está configurado.</p></div>
      </section> : <EmptyState title="Todavía no hay ejecuciones registradas" description="El historial se conectará a la tabla source_runs cuando Supabase esté configurado. La vista no inventa resultados de producción." action={<ButtonLink href="/settings#fuentes">Abrir configuración</ButtonLink>} />}
    </PageFrame>
  </AppShell>;
}
