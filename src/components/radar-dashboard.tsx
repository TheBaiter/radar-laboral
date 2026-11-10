"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { DataOrigin, Job } from "@/lib/jobs/types";
import { countJobsBySource, filterJobs, sortJobs } from "@/lib/jobs/query";
import { PageTopbar } from "./app-shell";
import { SaveJobButton } from "./save-job-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/tooltip";
import { CompanyMark, DataOriginNotice, Icon, PageFrame } from "./ui";

const sourceColors: Record<string, string> = { remotive: "#0d8176", jobicy: "#eaa56b", remoteok: "#6e8dc9" };
type Filter = "Todas" | "Nuevas" | "Remotas";

/** Presents one derived dashboard metric without owning its source state. */
function Metric({ label, value, note, accent }: { label: string; value: string; note: string; accent: string }) {
  return <article className="surface-card floating-card p-4"><div className="flex items-center justify-between"><span className="text-[11px] text-[var(--ink-muted)]">{label}</span><span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} /></div><p className="mt-4 text-[25px] font-bold tracking-[-.055em]">{value}</p><p className="mt-1 text-[11px] text-[var(--ink-muted)]">{note}</p></article>;
}

/** Presents one job with one detail destination and one independent save action. */
function JobCard({ job }: { job: Job }) {
  return <article className="surface-card floating-card flex min-h-[232px] flex-col p-5 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_44px_rgba(29,56,50,.12)]">
    <div className="flex items-start gap-3"><CompanyMark company={job.company} /><div className="min-w-0 flex-1"><p className="text-[10px] font-bold text-[var(--signal-dark)]">{job.sourceLabel}</p><Link href={`/jobs/${job.id}`} className="mt-1 block text-[15px] font-bold leading-5 tracking-[-.02em] hover:text-[var(--signal-dark)]">{job.title}</Link><p className="mt-1 truncate text-[11px] text-[var(--ink-muted)]">{job.company} · {job.location}</p></div><div className="text-right"><span className="block text-[17px] font-bold text-[var(--signal-dark)]">{job.matchScore}%</span><span className="text-[10px] text-[var(--ink-muted)]">match</span></div></div>
    <p className="mt-4 line-clamp-2 text-[12px] leading-5 text-[#52656a]">{job.description}</p>
    <div className="mt-4 flex flex-wrap gap-1.5">{job.tags.map((tag) => <span key={tag} className="tag-chip">{tag}</span>)}{job.isNew && <span className="tag-chip tag-chip-warm">Nueva</span>}</div>
    <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--line)] pt-4"><span className="text-[11px] text-[var(--ink-muted)]">{job.salary ?? "Salario no informado"}</span><SaveJobButton job={job} compact /></div>
  </article>;
}

/** Owns local dashboard search/filter state while rendering the repository projection. */
export function RadarDashboard({ jobs, origin }: { jobs: Job[]; origin: DataOrigin }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("Todas");
  const [tag, setTag] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const tags = [...new Set(jobs.flatMap((job) => job.tags))].slice(0, 10);
  const sourceGroups = countJobsBySource(jobs);
  const status = origin === "demo" ? { value: "Local", note: "snapshot procesado", accent: "#9e6fb0", label: "Datos locales" } : origin === "fallback" ? { value: "Respaldo", note: "fuente local activa", accent: "#c27b7b", label: "Respaldo local" } : { value: "Listo", note: "datos sincronizados", accent: "#51b98d", label: "Datos conectados" };
  const filteredJobs = useMemo(() => sortJobs(filterJobs(jobs, {
    query,
    isNew: filter === "Nuevas" ? true : undefined,
    mode: filter === "Remotas" ? "Remoto" : "",
    tag,
  }), "match"), [filter, jobs, query, tag]);

  return <>
    <PageTopbar eyebrow="Oportunidades" action={<span className="hidden items-center gap-2 rounded-full bg-[var(--signal-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--signal-dark)] sm:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-[#51b98d]" /> {status.label}</span>} />
    <PageFrame wide>
      <DataOriginNotice origin={origin} />
      <section className="dashboard-hero signal-grid p-6 sm:p-8">
        <div className="max-w-[720px]">
          <p className="eyebrow">Radar Laboral</p>
          <h1 className="mt-3 max-w-[680px] text-[clamp(28px,4vw,48px)] font-semibold leading-[1.02] tracking-[-.065em] text-[#153b39]">Ofertas procesadas, listas para elegir.</h1>
          <p className="mt-4 max-w-[560px] text-[13px] leading-6 text-[#53716c]">Tus agentes hacen la búsqueda y el primer filtrado. Acá solo tenés que encontrar qué merece una mirada más cercana.</p>
          <form role="search" className="hero-search-card" onSubmit={(event) => event.preventDefault()}><Icon name="search" size={18} /><label htmlFor="dashboard-search" className="sr-only">Buscar oportunidades</label><input id="dashboard-search" ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por rol, empresa o tecnología" />{query && <Tooltip><TooltipTrigger asChild><button type="button" className="icon-button shrink-0" onClick={() => { setQuery(""); searchRef.current?.focus(); }} aria-label="Limpiar búsqueda"><Icon name="close" size={15} /></button></TooltipTrigger><TooltipContent>Limpiar búsqueda</TooltipContent></Tooltip>}<span className="hidden text-[10px] text-[var(--ink-muted)] sm:inline">{filteredJobs.length} resultados</span></form>
          <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Filtros rápidos"><span className="mr-1 text-[11px] font-bold text-[var(--signal-dark)]">Filtrar</span>{(["Todas", "Nuevas", "Remotas"] as const).map((item) => <button key={item} type="button" onClick={() => setFilter(item)} aria-pressed={filter === item} className={`filter-chip ${filter === item ? "filter-chip-active" : ""}`}>{item}</button>)}</div>
        </div>
      </section>

      <section className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Resumen de oportunidades"><Metric label="Ofertas" value={String(jobs.length).padStart(2, "0")} note="procesadas por tus agentes" accent="var(--signal)" /><Metric label="Nuevas" value={String(jobs.filter((job) => job.isNew).length).padStart(2, "0")} note="para revisar primero" accent="var(--warm)" /><Metric label="Fuentes" value={String(new Set(jobs.map((job) => job.source)).size).padStart(2, "0")} note="con resultados disponibles" accent="#6e8dc9" /><Metric label="Estado" value={status.value} note={status.note} accent={status.accent} /></section>

      <section className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,.55fr)]" id="oportunidades">
        <div>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">Resultados</p><h2 className="mt-1 text-[22px] font-semibold tracking-[-.045em]">Oportunidades para mirar de cerca</h2></div><p className="text-[11px] text-[var(--ink-muted)]" aria-live="polite">{filteredJobs.length} {filteredJobs.length === 1 ? "resultado" : "resultados"}</p></div>
          {filteredJobs.length ? <div className="grid gap-3 md:grid-cols-2">{filteredJobs.map((job) => <JobCard key={job.id} job={job} />)}</div> : <div className="empty-state"><span className="empty-state-icon"><Icon name="search" size={18} /></span><h2 className="mt-4 text-[15px] font-semibold">No hay coincidencias</h2><p className="mt-2 text-[12px] text-[var(--ink-muted)]">Probá con otra palabra o quitá un filtro.</p><button type="button" onClick={() => { setQuery(""); setFilter("Todas"); setTag(null); }} className="button-link-secondary mt-5 rounded-xl px-4 py-2.5 text-[11px] font-bold">Limpiar búsqueda</button></div>}
        </div>
        <aside className="space-y-3">
          <section className="surface-card floating-card p-5"><div className="flex items-start justify-between gap-3"><div><p className="eyebrow">Fuentes</p><h2 className="mt-1 text-[17px] font-semibold">De dónde vienen</h2></div><Icon name="database" size={18} className="text-[var(--signal)]" /></div><div className="mt-5 space-y-3">{sourceGroups.map((source) => <div key={source.label} className="flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-[12px] text-[var(--foreground)]"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: sourceColors[source.label.toLowerCase().replace(" ", "")] ?? "#8bb7ae" }} />{source.label}</span><span className="rounded-full bg-[var(--surface-soft)] px-2 py-1 text-[10px] font-bold text-[var(--ink-muted)]">{source.count}</span></div>)}</div></section>
          <section className="surface-card floating-card p-5"><div className="flex items-start justify-between gap-3"><div><p className="eyebrow">Tecnologías</p><h2 className="mt-1 text-[17px] font-semibold">Filtrá por señal</h2></div><Icon name="sliders" size={18} className="text-[var(--signal)]" /></div><div className="mt-4 flex flex-wrap gap-2">{tags.map((item) => <button key={item} type="button" onClick={() => setTag(tag === item ? null : item)} aria-pressed={tag === item} className={`tag-chip ${tag === item ? "tag-chip-active" : ""}`}>{item}</button>)}</div></section>
        </aside>
      </section>
    </PageFrame>
  </>;
}
