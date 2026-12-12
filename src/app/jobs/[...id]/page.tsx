import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AppShell, PageTopbar } from "@/components/app-shell";
import { SaveJobButton } from "@/components/save-job-button";
import { SelectOfferButton } from "@/components/select-offer-button";
import { CompanyMark, DataOriginNotice, Icon, PageFrame } from "@/components/ui";
import { getJobsWithOrigin } from "@/lib/jobs/repository";
import { jobDetailIdCandidates } from "@/lib/jobs/routes";
import { sourceName } from "@/lib/jobs/query";

export default function JobDetailPage({ params }: { params: Promise<{ id: string[] }> }) {
  return <Suspense fallback={<AppShell current="jobs"><PageTopbar eyebrow="Detalle de oferta" /><PageFrame><div className="surface-card p-8 text-[13px] text-[var(--ink-muted)]">Cargando detalle…</div></PageFrame></AppShell>}><JobDetail params={params} /></Suspense>;
}

async function JobDetail({ params }: { params: Promise<{ id: string[] }> }) {
  await connection();
  const { id: idSegments } = await params;
  const result = await getJobsWithOrigin({ includeArchived: true });
  const job = result.jobs.find((item) => jobDetailIdCandidates(idSegments).includes(item.id));
  if (result.origin === "fallback") return <AppShell current="jobs"><PageFrame><DataOriginNotice origin={result.origin} /></PageFrame></AppShell>;
  if (!job) notFound();
  const postedLabel = !Number.isFinite(Date.parse(job.postedAt)) || job.postedAt === "1970-01-01T00:00:00.000Z"
    ? "No informada"
    : new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(job.postedAt));

  const status = job.catalogStatus;
  const stateLabel = status === "closed" ? "Cerrada" : status === "expired" ? "Vencida" : status === "needs-review" ? "Requiere nueva verificación" : null;
  return <AppShell current="jobs"><PageTopbar eyebrow="Detalle de oferta" /><PageFrame>
    <DataOriginNotice origin={result.origin} />
    <Link href={stateLabel ? "/jobs?view=archive" : "/jobs"} className="inline-flex items-center gap-2 text-[12px] font-bold text-[var(--signal-dark)] hover:underline"><span aria-hidden="true">←</span> Volver al explorador</Link>
    <article className="surface-card [overflow-wrap:anywhere] mt-5 p-6 sm:p-9">
      {stateLabel && <p className="mb-4 text-[12px] font-semibold text-[var(--ink-muted)]">{stateLabel}. Se conserva como referencia histórica.</p>}
      <div className="flex flex-wrap items-start gap-4"><CompanyMark company={job.company} size="lg" /><div className="min-w-0 flex-1"><p className="eyebrow">{sourceName(job)}</p><h1 className="mt-2 text-[clamp(28px,4vw,42px)] font-semibold leading-[1.05] tracking-[-.06em]">{job.title}</h1><p className="mt-3 text-[13px] text-[var(--ink-muted)]">{job.company} <span className="mx-1">·</span> {job.location} <span className="mx-1">·</span> {job.workMode}</p></div></div>
      <div className="mt-8 grid gap-4 border-y border-[var(--line)] py-5 sm:grid-cols-3"><div><p className="text-[10px] text-[var(--ink-muted)]">Publicación</p><p className="mt-1 text-[13px] font-semibold">{postedLabel}</p></div><div><p className="text-[10px] text-[var(--ink-muted)]">Compensación</p><p className="mt-1 text-[13px] font-semibold">{job.salary ?? "No informada"}</p></div><div><p className="text-[10px] text-[var(--ink-muted)]">Etiquetas</p><p className="mt-1 text-[13px] font-semibold">{job.tags.join(" · ") || "Sin etiquetas"}</p></div></div>
      {job.description && <div className="mt-7 max-w-[700px]"><h2 className="text-[17px] font-semibold tracking-[-.03em]">Sobre esta oferta</h2><p className="mt-3 text-[14px] leading-7 text-[#52656a]">{job.description}</p></div>}
      {result.origin === "local" && <div className="mt-5 space-y-1 text-[12px] text-[var(--ink-muted)]"><p>Ingreso al catálogo: {job.lifecycle?.firstSavedAt ? new Date(job.lifecycle.firstSavedAt).toLocaleString("es-AR", { hour12: false }) : "No registrado"}</p><p>Última verificación informada: {job.lifecycle?.lastVerifiedAt ? new Date(job.lifecycle.lastVerifiedAt).toLocaleString("es-AR", { hour12: false }) : "No registrada"}</p><a href={job.url} target="_blank" rel="noreferrer" className="break-all underline">{job.url}</a></div>}
      {job.source === "himalayas" && <p className="mt-5 text-[12px]">Fuente: <a className="text-[var(--signal-dark)] underline" href="https://himalayas.app" target="_blank" rel="noreferrer">Himalayas</a>.</p>}
      <div className="mt-8 flex flex-wrap items-center gap-3"><a href={job.url} target="_blank" rel="noreferrer" className="button-link">Abrir publicación original <Icon name="external-link" size={14} /></a><SaveJobButton job={job} /><SelectOfferButton job={job} /></div>
    </article>
  </PageFrame></AppShell>;
}
