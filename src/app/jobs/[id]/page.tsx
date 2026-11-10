import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AppShell, PageTopbar } from "@/components/app-shell";
import { SaveJobButton } from "@/components/save-job-button";
import { CompanyMark, DataOriginNotice, Icon, PageFrame } from "@/components/ui";
import { getJobsWithOrigin } from "@/lib/jobs/repository";

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<AppShell current="jobs"><PageTopbar eyebrow="Detalle de oferta" /><PageFrame><div className="surface-card p-8 text-[13px] text-[var(--ink-muted)]">Cargando detalle…</div></PageFrame></AppShell>}><JobDetail params={params} /></Suspense>;
}

async function JobDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getJobsWithOrigin();
  const job = result.jobs.find((item) => item.id === id);
  if (!job) notFound();
  const postedLabel = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(job.postedAt));

  return <AppShell current="jobs"><PageTopbar eyebrow="Detalle de oferta" /><PageFrame>
    <DataOriginNotice origin={result.origin} />
    <Link href="/jobs" className="inline-flex items-center gap-2 text-[12px] font-bold text-[var(--signal-dark)] hover:underline"><span aria-hidden="true">←</span> Volver al explorador</Link>
    <article className="surface-card mt-5 p-6 sm:p-9">
      <div className="flex flex-wrap items-start gap-4"><CompanyMark company={job.company} size="lg" /><div className="min-w-0 flex-1"><p className="eyebrow">{job.sourceLabel}</p><h1 className="mt-2 text-[clamp(28px,4vw,42px)] font-semibold leading-[1.05] tracking-[-.06em]">{job.title}</h1><p className="mt-3 text-[13px] text-[var(--ink-muted)]">{job.company} <span className="mx-1">·</span> {job.location} <span className="mx-1">·</span> {job.workMode}</p></div><div className="rounded-xl bg-[var(--signal-soft)] px-3 py-2 text-center"><span className="block text-[18px] font-bold text-[var(--signal-dark)]">{(job.isFixture ? job.matchScore : job.evaluation?.score) == null ? "Sin evaluar" : `${(job.isFixture ? job.matchScore : job.evaluation?.score)}%`}</span><span className="text-[10px] text-[var(--signal-dark)]">{(job.isFixture ? job.matchScore : job.evaluation?.score) == null ? "Pendiente" : "coincidencia"}</span></div></div>
      <div className="mt-8 grid gap-4 border-y border-[var(--line)] py-5 sm:grid-cols-3"><div><p className="text-[10px] text-[var(--ink-muted)]">Publicado</p><p className="mt-1 text-[13px] font-semibold">{postedLabel}</p></div><div><p className="text-[10px] text-[var(--ink-muted)]">Compensación</p><p className="mt-1 text-[13px] font-semibold">{job.salary ?? "No informada"}</p></div><div><p className="text-[10px] text-[var(--ink-muted)]">Tecnologías</p><p className="mt-1 text-[13px] font-semibold">{job.tags.join(" · ")}</p></div></div>
      <div className="mt-7 max-w-[700px]"><h2 className="text-[17px] font-semibold tracking-[-.03em]">Sobre esta oportunidad</h2><p className="mt-3 text-[14px] leading-7 text-[#52656a]">{job.description}</p><p className="mt-4 text-[12px] leading-6 text-[var(--ink-muted)]">Esta vista conserva el enlace y la procedencia original para que puedas revisar la publicación antes de postularte.</p></div>
      {job.evaluation && <section className="mt-7 max-w-[700px]" aria-labelledby="agent-review-title">
        <h2 id="agent-review-title" className="text-[17px] font-semibold">Evaluación del agente</h2>
        <p className="mt-2 text-[12px] text-[var(--ink-muted)]">Estado: {job.evaluation.status === "recommended" ? "Recomendada" : job.evaluation.status === "needs_review" ? "Requiere revisión" : "No recomendada"}</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-[13px] leading-6">{job.evaluation.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
        {job.evaluation.concerns.length > 0 && <p className="mt-3 text-[12px] leading-6">Aspectos a revisar: {job.evaluation.concerns.join("; ")}</p>}
        {job.evaluation.unknowns.length > 0 && <p className="mt-2 text-[12px] leading-6">Falta confirmar: {job.evaluation.unknowns.join("; ")}</p>}
      </section>}
      {job.source === "himalayas" && <p className="mt-5 text-[12px]">Fuente: <a className="text-[var(--signal-dark)] underline" href="https://himalayas.app" target="_blank" rel="noreferrer">Himalayas</a>. El enlace de postulación se conserva sin cambios.</p>}
      <div className="mt-8 flex flex-wrap items-center gap-3"><a href={job.url} target="_blank" rel="noreferrer" className="button-link">Abrir publicación original <Icon name="external-link" size={14} /></a><SaveJobButton job={job} /></div>
    </article>
  </PageFrame></AppShell>;
}
