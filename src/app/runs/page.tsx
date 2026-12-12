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
  if (origin === "fallback" || sourceRuns.origin === "fallback") return <AppShell current="runs"><PageFrame><DataOriginNotice origin="fallback" /></PageFrame></AppShell>;
  const showsDemoSummary = origin === "demo";
  const hasManualRuns = sourceRuns.origin === "local" && sourceRuns.runs.length > 0;
  return <AppShell current="runs">
    <PageTopbar eyebrow="Importaciones" />
    <PageFrame>
      <DataOriginNotice origin={origin} />
      <PageHeader eyebrow="Catálogo local" title="Historial de importaciones" description="Los últimos 30 registros, del más reciente al más antiguo." />
      {hasManualRuns ? <section className="surface-card floating-card p-5 sm:p-6" aria-labelledby="manual-runs-title">
        <div className="flex flex-wrap items-start justify-between gap-4"><h2 id="manual-runs-title" className="text-[20px] font-semibold">Lotes registrados</h2><span className="rounded-full bg-[var(--signal-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--signal-dark)]">{sourceRuns.runs.length} {sourceRuns.runs.length === 1 ? "registro" : "registros"}</span></div>
        <div className="mt-6 space-y-3">{sourceRuns.runs.slice(0, 30).map((run) => {
          const criteria = criteriaText(run.criteria);
          const noPublicLocalVacancy = run.source.startsWith("local-web:") && run.status === "completed" && run.fetchedCount === 0 && run.errorCount === 0;
          const statusLabel = noPublicLocalVacancy ? "Sin vacantes públicas" : run.status === "completed" ? "Completada" : run.status === "failed" ? "Con fallo" : run.status;
          const statusClass = noPublicLocalVacancy ? "bg-[#f7f0d8] text-[#786321]" : run.status === "completed" ? "bg-[var(--signal-soft)] text-[var(--signal-dark)]" : "bg-[#fff1df] text-[#a56129]";
          return <article key={run.id} className="rounded-xl border border-[var(--line)] bg-[var(--surface-soft)] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[13px] font-semibold">{run.sourceLabel === "Importacion del agente" ? "Importación del agente" : run.sourceLabel}</p><p className="mt-1 text-[11px] text-[var(--ink-muted)]">{new Date(run.startedAt).toLocaleString("es-AR", { hour12: false })} · {run.fetchedCount} {run.fetchedCount === 1 ? "recibida" : "recibidas"} · {run.insertedCount} {run.insertedCount === 1 ? "incorporada" : "incorporadas"} · {run.updatedCount} {run.updatedCount === 1 ? "actualizada" : "actualizadas"}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusClass}`}>{statusLabel}</span></div>{(run.errorCount > 0 || criteria || noPublicLocalVacancy) && <p className="mt-3 text-[11px] leading-5 text-[var(--ink-muted)]">{noPublicLocalVacancy ? "La página oficial fue revisada y no publicó una oferta estructurada." : criteria ? `Consulta: ${criteria}.` : `Registros con errores: ${run.errorCount}.`}</p>}</article>;
        })}</div>
      </section> : showsDemoSummary ? <section id="demo" className="surface-card floating-card p-5 sm:p-6" aria-labelledby="demo-run-title">
        <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="eyebrow">Modo demo</p><h2 id="demo-run-title" className="mt-1 text-[20px] font-semibold tracking-[-.04em]">Conjunto local de ejemplo.</h2><p className="mt-2 max-w-[620px] text-[12px] leading-5 text-[var(--ink-muted)]">El modo de ejemplo está activado. Estas ofertas son ficticias.</p></div><span className="rounded-full bg-[var(--signal-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--signal-dark)]">Demo</span></div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-[var(--surface-soft)] p-4"><span className="text-[11px] text-[var(--ink-muted)]">Ofertas</span><strong className="mt-2 block text-[22px] tracking-[-.05em]">{jobs.length}</strong></div><div className="rounded-xl bg-[var(--surface-soft)] p-4"><span className="text-[11px] text-[var(--ink-muted)]">Fuentes</span><strong className="mt-2 block text-[22px] tracking-[-.05em]">{new Set(jobs.map((job) => job.source)).size}</strong></div><div className="rounded-xl bg-[var(--surface-soft)] p-4"><span className="text-[11px] text-[var(--ink-muted)]">Generado</span><strong className="mt-2 block text-[14px] tracking-[-.02em]">{demoDataset.generatedAt.slice(0, 10)}</strong></div></div>
      </section> : <EmptyState title="Sin importaciones registradas" description="Los lotes aparecerán al importar ofertas." action={<ButtonLink href="/settings">Ver instrucciones</ButtonLink>} />}
    </PageFrame>
  </AppShell>;
}
