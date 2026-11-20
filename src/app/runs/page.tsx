import { connection } from "next/server";
import { AppShell, PageTopbar } from "@/components/app-shell";
import { ButtonLink, DataOriginNotice, EmptyState, PageFrame, PageHeader } from "@/components/ui";
import { demoDataset } from "@/lib/jobs/demo";
import { getJobsWithOrigin, getSourceRuns } from "@/lib/jobs/repository";

export const instant = false;

function criteriaText(criteria: Record<string, unknown>): string | null {
  return typeof criteria.query === "string" && criteria.query.trim() ? criteria.query : null;
}

export default async function RunsPage() {
  await connection();
  const [{ jobs, origin }, sourceRuns] = await Promise.all([getJobsWithOrigin(), getSourceRuns()]);
  const showsDemoSummary = origin === "demo" || origin === "fallback";
  const hasManualRuns = (sourceRuns.origin === "local" || sourceRuns.origin === "supabase") && sourceRuns.runs.length > 0;
  return <AppShell current="runs">
    <PageTopbar eyebrow="Historial" />
    <PageFrame>
      <DataOriginNotice origin={origin} />
      <PageHeader eyebrow="Historial de recopilación" title="Qué devolvió cada fuente." description="Cada consulta manual puede registrar fecha, cantidad, criterios técnicos y errores sin inventar resultados de producción." />
      {hasManualRuns ? <section className="surface-card floating-card p-5 sm:p-6" aria-labelledby="manual-runs-title">
        <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="eyebrow">Ejecuciones manuales</p><h2 id="manual-runs-title" className="mt-1 text-[20px] font-semibold tracking-[-.04em]">Historial técnico por fuente.</h2><p className="mt-2 max-w-[620px] text-[12px] leading-5 text-[var(--ink-muted)]">Son consultas realizadas bajo demanda. Los criterios se guardan sólo para explicar la recopilación.</p></div><span className="rounded-full bg-[var(--signal-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--signal-dark)]">{sourceRuns.runs.length} registros</span></div>
        <div className="mt-6 space-y-3">{sourceRuns.runs.slice(0, 30).map((run) => {
          const criteria = criteriaText(run.criteria);
          const noPublicLocalVacancy = run.source.startsWith("local-web:") && run.status === "completed" && run.fetchedCount === 0 && run.errorCount === 0;
          const statusLabel = noPublicLocalVacancy ? "Sin vacantes públicas" : run.status === "completed" ? "Completada" : run.status === "failed" ? "Con fallo" : run.status;
          const statusClass = noPublicLocalVacancy ? "bg-[#f7f0d8] text-[#786321]" : run.status === "completed" ? "bg-[var(--signal-soft)] text-[var(--signal-dark)]" : "bg-[#fff1df] text-[#a56129]";
          return <article key={run.id} className="rounded-xl border border-[var(--line)] bg-[var(--surface-soft)] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[13px] font-semibold">{run.sourceLabel}</p><p className="mt-1 text-[11px] text-[var(--ink-muted)]">{run.startedAt.slice(0, 16).replace("T", " ")} · {run.fetchedCount} recibidas · {run.insertedCount} válidas</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusClass}`}>{statusLabel}</span></div>{(run.errorCount > 0 || criteria || noPublicLocalVacancy) && <p className="mt-3 text-[11px] leading-5 text-[var(--ink-muted)]">{noPublicLocalVacancy ? "La página oficial fue revisada y no publicó una oferta estructurada." : criteria ? `Consulta: ${criteria}.` : `Registros con errores: ${run.errorCount}.`}</p>}</article>;
        })}</div>
      </section> : showsDemoSummary ? <section id="demo" className="surface-card floating-card p-5 sm:p-6" aria-labelledby="demo-run-title">
        <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="eyebrow">Modo demo</p><h2 id="demo-run-title" className="mt-1 text-[20px] font-semibold tracking-[-.04em]">Conjunto local de ejemplo.</h2><p className="mt-2 max-w-[620px] text-[12px] leading-5 text-[var(--ink-muted)]">La home muestra este snapshot sólo cuando no puede leer ofertas persistidas. No representa una ejecución real.</p></div><span className="rounded-full bg-[var(--signal-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--signal-dark)]">{origin === "fallback" ? "Respaldo local" : "Demo"}</span></div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-[var(--surface-soft)] p-4"><span className="text-[11px] text-[var(--ink-muted)]">Ofertas</span><strong className="mt-2 block text-[22px] tracking-[-.05em]">{jobs.length}</strong></div><div className="rounded-xl bg-[var(--surface-soft)] p-4"><span className="text-[11px] text-[var(--ink-muted)]">Fuentes</span><strong className="mt-2 block text-[22px] tracking-[-.05em]">{new Set(jobs.map((job) => job.source)).size}</strong></div><div className="rounded-xl bg-[var(--surface-soft)] p-4"><span className="text-[11px] text-[var(--ink-muted)]">Generado</span><strong className="mt-2 block text-[14px] tracking-[-.02em]">{demoDataset.generatedAt.slice(0, 10)}</strong></div></div>
        <div className="mt-5 border-t border-[var(--line)] pt-5"><p className="text-[11px] font-bold text-[var(--foreground)]">Guardar una recopilación validada</p><code className="mt-2 block overflow-x-auto rounded-xl bg-[#193936] px-4 py-3 text-[11px] text-[#d9f0e9]">npm run collect -- --query &quot;Backend&quot; --limit 25</code><p className="mt-2 text-[11px] text-[var(--ink-muted)]">El comando guarda el catálogo y el historial técnico en `data/local/catalog.json`.</p></div>
      </section> : <EmptyState title="Todavía no hay ejecuciones registradas" description={sourceRuns.origin === "fallback" ? "No se pudo leer el historial local; la vista no inventa resultados de producción." : "El historial mostrará las consultas manuales cuando exista una ejecución guardada en el archivo local."} action={<ButtonLink href="/settings#fuentes">Ver instrucciones</ButtonLink>} />}
    </PageFrame>
  </AppShell>;
}
