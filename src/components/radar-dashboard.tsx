"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { DataOrigin, Job } from "@/lib/jobs/types";
import { countJobsBySource, filterJobs, sourceName } from "@/lib/jobs/query";
import { newOfferDays } from "@/lib/jobs/catalog-lifecycle";
import { jobDetailPath } from "@/lib/jobs/routes";
import { PageTopbar } from "./app-shell";
import { SaveJobButton } from "./save-job-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/tooltip";
import { CompanyMark, DataOriginNotice, Icon, PageFrame } from "./ui";

const sourceColors: Record<string, string> = { remotive: "#0d8176", jobicy: "#eaa56b", remoteok: "#6e8dc9" };
const dashboardResultLimit = 12;
type Filter = "Todas" | "Nuevas" | "Remotas";

/** Presents one derived dashboard metric without owning its source state. */
function Metric({ label, value, note, accent }: { label: string; value: string; note: string; accent: string }) {
  return <article className="surface-card floating-card p-4"><div className="flex items-center justify-between"><span className="text-[11px] text-[var(--ink-muted)]">{label}</span><span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} /></div><p className="mt-1 text-[25px] font-bold tracking-[-.055em]">{value}</p><p className="mt-1 text-[11px] text-[var(--ink-muted)]">{note}</p></article>;
}

/** Presents one job with one detail destination and one independent save action. */
function JobCard({ job }: { job: Job }) {
  return <article className="surface-card floating-card flex min-w-0 flex-col p-4 [overflow-wrap:anywhere]">
    <div className="flex items-start gap-3">
      <CompanyMark company={job.company} />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold text-[var(--signal-dark)]">{sourceName(job)}</p>
        <Link href={jobDetailPath(job.id)} className="mt-1 block text-[16px] font-semibold leading-5 hover:text-[var(--signal-dark)]">{job.title}</Link>
        <p className="mt-1 text-[12px] text-[var(--ink-muted)]">{job.company} · {job.location}</p>
      </div>
      <SaveJobButton job={job} compact />
    </div>
    <div className="my-3 flex flex-wrap items-center gap-2">
      {job.isNew && <span className="tag-chip tag-chip-warm">Nueva</span>}
      {job.tags.map((tag, index) => <span key={index} className="tag-chip">{tag}</span>)}
    </div>
    <div className="mt-auto flex flex-wrap justify-between gap-2 border-t border-[var(--line)] pt-3 text-[11px] text-[var(--ink-muted)]">
      <span>{job.salary ?? "Salario no informado"}</span><span>{job.workMode}</span>
    </div>
  </article>;
}

/** Owns local dashboard search/filter state while rendering the repository projection. */
export function RadarDashboard({ jobs, origin }: { jobs: Job[]; origin: DataOrigin }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("Todas");
  const [tag, setTag] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const tags = [...new Set([...(tag ? [tag] : []), ...jobs.flatMap(job => job.tags)])].slice(0, 10);
  const sourceGroups = countJobsBySource(jobs);
  const filteredJobs = useMemo(() => filterJobs(jobs, {
    query,
    isNew: filter === "Nuevas" ? true : undefined,
    mode: filter === "Remotas" ? "Remoto" : "",
    tag,
  }), [filter, jobs, query, tag]);
  const [limit, setLimit] = useState(dashboardResultLimit);
  const visibleJobs = filteredJobs.slice(0, limit);
  if (origin === "fallback") return <PageFrame><DataOriginNotice origin={origin} /></PageFrame>;

  return <>
    <PageTopbar eyebrow="Oportunidades" />
    <PageFrame wide>
      <DataOriginNotice origin={origin} showArchive={jobs.length > 0} />
      <section className="dashboard-hero signal-grid p-5 sm:p-6">
        <div className="w-full max-w-[720px]">
          <h1 className="max-w-[680px] text-[clamp(28px,4vw,40px)] font-semibold leading-[1.02] tracking-[-.065em] text-[#153b39]">Ofertas activas</h1>
          <form role="search" className="hero-search-card" onSubmit={(event) => event.preventDefault()}><Icon name="search" size={18} /><label htmlFor="dashboard-search" className="sr-only">Buscar oportunidades</label><input id="dashboard-search" ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Puesto, empresa, ubicación o etiqueta" />{query && <Tooltip><TooltipTrigger asChild><button type="button" className="icon-button shrink-0" onClick={() => { setQuery(""); searchRef.current?.focus(); }} aria-label="Limpiar búsqueda"><Icon name="close" size={15} /></button></TooltipTrigger><TooltipContent>Limpiar búsqueda</TooltipContent></Tooltip>}<span className="hidden text-[10px] text-[var(--ink-muted)] sm:inline">{filteredJobs.length} {filteredJobs.length === 1 ? "resultado" : "resultados"}</span></form>
          <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Filtros rápidos"><span className="mr-1 text-[11px] font-bold text-[var(--signal-dark)]">Filtrar</span>{(["Todas", "Nuevas", "Remotas"] as const).map((item) => <button key={item} type="button" onClick={() => setFilter(item)} aria-pressed={filter === item} className={`filter-chip ${filter === item ? "filter-chip-active" : ""}`}>{item}</button>)}</div>
        </div>
      </section>

      <section className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3" aria-label="Resumen de oportunidades"><Metric label="Activas" value={String(jobs.length)} note="en el catálogo" accent="var(--signal)" />
        <Metric label="Nuevas" value={String(jobs.filter(job => job.isNew).length)} note={origin === "demo" ? "en el ejemplo" : `incorporadas en los últimos ${newOfferDays} días`} accent="var(--warm)" />
        <Metric label="Fuentes" value={String(sourceGroups.length)} note="con ofertas activas" accent="#6e8dc9" />
      </section>
      <section className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_260px]" id="oportunidades">
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[20px] font-semibold tracking-tight">Últimas incorporaciones</h2>
            <Link href="/jobs" className="text-[12px] font-bold text-[var(--signal-dark)] hover:underline">Explorar todas las activas</Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2" aria-live="polite">
            {visibleJobs.map(job => <JobCard key={job.id} job={job} />)}
          </div>
          {filteredJobs.length > visibleJobs.length && <button type="button" className="button-link mt-4" onClick={() => setLimit(limit + dashboardResultLimit)}>Mostrar más ({visibleJobs.length} de {filteredJobs.length})</button>}
          {!visibleJobs.length && <div className="empty-state">
            <h2 className="text-[15px] font-semibold">{jobs.length ? "No hay coincidencias" : "No hay ofertas activas"}</h2>
            {jobs.length ? <button type="button" onClick={() => { setQuery(""); setFilter("Todas"); setTag(null); }} className="button-link-secondary mt-4 rounded-xl px-4 py-2 text-[12px]">Limpiar filtros</button> : <Link href="/jobs?view=archive" className="mt-3 block text-[12px] underline">Ver ofertas históricas</Link>}
          </div>}
        </div>
        <aside className="space-y-3 [overflow-wrap:anywhere]">
          {sourceGroups.length > 0 && <section className="surface-card floating-card p-5"><div className="flex items-start justify-between gap-3"><div><p className="eyebrow">Fuentes</p><h2 className="mt-1 text-[17px] font-semibold">De dónde vienen</h2></div><Icon name="database" size={18} className="text-[var(--signal)]" /></div><div className="mt-5 space-y-3">{sourceGroups.map((source) => <div key={source.source} className="flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-[12px] text-[var(--foreground)]"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: sourceColors[source.label.toLowerCase().replace(" ", "")] ?? "#8bb7ae" }} />{source.label}</span><span className="rounded-full bg-[var(--surface-soft)] px-2 py-1 text-[10px] font-bold text-[var(--ink-muted)]">{source.count}</span></div>)}</div></section>}
          {tags.length > 0 && <section className="surface-card floating-card p-5"><div className="flex items-start justify-between gap-3"><div><p className="eyebrow">Etiquetas</p><h2 className="mt-1 text-[17px] font-semibold">Filtrar por etiqueta</h2></div><Icon name="sliders" size={18} className="text-[var(--signal)]" /></div><div className="mt-4 flex flex-wrap gap-2">{tags.map((item) => <button key={item} type="button" onClick={() => setTag(tag === item ? null : item)} aria-pressed={tag === item} className={`tag-chip ${tag === item ? "tag-chip-active" : ""}`}>{item}</button>)}</div></section>}
        </aside>
      </section>
    </PageFrame>
  </>;
}
