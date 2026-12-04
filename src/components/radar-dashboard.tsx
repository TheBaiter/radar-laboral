"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { DataOrigin, Job } from "@/lib/jobs/types";
import { countJobsBySource, filterJobs, filterTechnicalProfile, getTechnicalHighlights, sortJobs } from "@/lib/jobs/query";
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
  return <article className="surface-card floating-card p-4"><div className="flex items-center justify-between"><span className="text-[11px] text-[var(--ink-muted)]">{label}</span><span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} /></div><p className="mt-4 text-[25px] font-bold tracking-[-.055em]">{value}</p><p className="mt-1 text-[11px] text-[var(--ink-muted)]">{note}</p></article>;
}

/** Presents one job with one detail destination and one independent save action. */
function JobCard({ job, compact = false }: { job: Job; compact?: boolean }) {
  return <article className={`surface-card floating-card flex flex-col ${compact ? "p-4" : "min-h-[232px] p-5 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_44px_rgba(29,56,50,.12)]"}`}>
    <div className="flex items-start gap-3"><CompanyMark company={job.company} /><div className="min-w-0 flex-1"><p className="text-[10px] font-bold text-[var(--signal-dark)]">{job.sourceLabel}</p><Link href={jobDetailPath(job.id)} className="mt-1 block text-[15px] font-bold leading-5 tracking-[-.02em] hover:text-[var(--signal-dark)]">{job.title}</Link><p className="mt-1 line-clamp-2 text-[11px] text-[var(--ink-muted)]">{job.company} · {job.location}</p></div></div>
    {compact ? <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3"><div className="min-w-0"><p className="truncate text-[11px] text-[var(--ink-muted)]">{job.salary ?? "Salario no informado"}</p><p className="mt-1 text-[10px] font-semibold text-[var(--signal-dark)]">{job.workMode}</p></div><div className="flex items-center gap-2">{job.isNew && <span className="tag-chip tag-chip-warm">Nueva</span>}<SaveJobButton job={job} compact /></div></div> : <>
    <p className="mt-4 line-clamp-2 text-[12px] leading-5 text-[#52656a]">{job.description}</p>
    <div className="mt-4 flex flex-wrap gap-1.5">{job.tags.map((tag, index) => <span key={`${job.id}-${tag}-${index}`} className="tag-chip">{tag}</span>)}{job.isNew && <span className="tag-chip tag-chip-warm">Nueva</span>}</div>
    <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--line)] pt-4"><span className="text-[11px] text-[var(--ink-muted)]">{job.salary ?? "Salario no informado"}</span><SaveJobButton job={job} compact /></div>
    </>}
  </article>;
}

/** Owns local dashboard search/filter state while rendering the repository projection. */
export function RadarDashboard({ jobs, origin }: { jobs: Job[]; origin: DataOrigin }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("Todas");
  const [tag, setTag] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const technicalJobs = useMemo(() => sortJobs(filterTechnicalProfile(jobs), "recent"), [jobs]);
  const tags = [...new Set(technicalJobs.flatMap((job) => job.tags))].slice(0, 10);
  const sourceGroups = countJobsBySource(technicalJobs);
  const filteredJobs = useMemo(() => filterJobs(technicalJobs, {
    query,
    isNew: filter === "Nuevas" ? true : undefined,
    mode: filter === "Remotas" ? "Remoto" : "",
    tag,
  }), [filter, technicalJobs, query, tag]);
  const evidenceBuckets = useMemo(() => {
    const usedIds = new Set<string>();
    const pickOne = (candidates: Job[]) => {
      const job = getTechnicalHighlights(candidates.filter((candidate) => !usedIds.has(candidate.id)), 1)[0];
      if (job) usedIds.add(job.id);
      return job;
    };
    const remoteWithSalary = pickOne(filteredJobs.filter((job) => job.workMode === "Remoto" && Boolean(job.salary?.trim())));
    const regional = pickOne(filteredJobs.filter((job) => /cordoba|capital federal|buenos aires|caba|cruz del eje/i.test(job.location.normalize("NFD").replace(/[\u0300-\u036f]/g, ""))));
    const recent = pickOne(filteredJobs);
    return [
      { id: "salary", eyebrow: "Rango publicado", title: "Remoto con remuneración visible", description: "La fuente expone un rango; moneda y período se conservan tal como aparecen.", job: remoteWithSalary },
      { id: "region", eyebrow: "Zona publicada", title: "Córdoba / CABA", description: "Ofertas con ubicación en los polos priorizados para revisar modalidad y traslado.", job: regional },
      { id: "recent", eyebrow: "Observación reciente", title: "Últimas señales técnicas", description: "La observación más reciente dentro del filtro técnico regional.", job: recent },
    ];
  }, [filteredJobs]);
  const highlightJobs = useMemo(() => evidenceBuckets.flatMap((bucket) => bucket.job ? [bucket.job] : []), [evidenceBuckets]);
  const highlightIds = useMemo(() => new Set(highlightJobs.map((job) => job.id)), [highlightJobs]);
  const visibleJobs = filteredJobs.filter((job) => !highlightIds.has(job.id)).slice(0, dashboardResultLimit);

  return <>
    <PageTopbar eyebrow="Oportunidades" />
    <PageFrame wide>
      <DataOriginNotice origin={origin} />
      <section className="dashboard-hero signal-grid p-5 sm:p-6">
        <div className="max-w-[720px]">
          <p className="eyebrow">Radar Laboral</p>
          <h1 className="mt-3 max-w-[680px] text-[clamp(28px,4vw,48px)] font-semibold leading-[1.02] tracking-[-.065em] text-[#153b39]">Ofertas filtradas para revisar.</h1>
          <p className="mt-4 max-w-[560px] text-[13px] leading-6 text-[#53716c]">La vista inicial prioriza señales técnicas y elegibilidad explícita para Argentina y Latinoamérica. Abrí cada publicación desde su fuente original.</p>
          <form role="search" className="hero-search-card" onSubmit={(event) => event.preventDefault()}><Icon name="search" size={18} /><label htmlFor="dashboard-search" className="sr-only">Buscar oportunidades</label><input id="dashboard-search" ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por rol, empresa o tecnología" />{query && <Tooltip><TooltipTrigger asChild><button type="button" className="icon-button shrink-0" onClick={() => { setQuery(""); searchRef.current?.focus(); }} aria-label="Limpiar búsqueda"><Icon name="close" size={15} /></button></TooltipTrigger><TooltipContent>Limpiar búsqueda</TooltipContent></Tooltip>}<span className="hidden text-[10px] text-[var(--ink-muted)] sm:inline">{filteredJobs.length} resultados</span></form>
          <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Filtros rápidos"><span className="mr-1 text-[11px] font-bold text-[var(--signal-dark)]">Filtrar</span>{(["Todas", "Nuevas", "Remotas"] as const).map((item) => <button key={item} type="button" onClick={() => setFilter(item)} aria-pressed={filter === item} className={`filter-chip ${filter === item ? "filter-chip-active" : ""}`}>{item}</button>)}</div>
        </div>
      </section>

      <section className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3" aria-label="Resumen de oportunidades"><Metric label="Catálogo" value={String(jobs.length).padStart(2, "0")} note="ofertas del catálogo" accent="var(--signal)" /><Metric label="Filtro técnico" value={String(technicalJobs.length).padStart(2, "0")} note="con señal regional explícita" accent="var(--warm)" /><Metric label="Fuentes" value={String(new Set(technicalJobs.map((job) => job.source)).size).padStart(2, "0")} note="en el filtro inicial" accent="#6e8dc9" /></section>

      <section className="surface-card mt-4 flex flex-wrap items-center justify-between gap-3 p-3" aria-labelledby="technical-filter-title"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-baseline gap-x-3 gap-y-1"><p className="eyebrow">Criterios técnicos</p><h2 id="technical-filter-title" className="text-[15px] font-semibold">Qué entra en este filtro</h2></div><p className="mt-1 text-[11px] leading-4 text-[var(--ink-muted)]">Señales explícitas de puesto, tecnología y ubicación publicada; no es un porcentaje de compatibilidad personal.</p><div className="mt-2 flex flex-wrap gap-1.5"><span className="tag-chip">Backend / Full Stack</span><span className="tag-chip">React / Next</span><span className="tag-chip">Node / TypeScript</span><span className="tag-chip">.NET / C#</span><span className="tag-chip">API / ERP</span><span className="tag-chip">Argentina / LATAM</span></div></div><Link href="/jobs?view=technical" className="button-link-secondary shrink-0 rounded-xl px-3 py-2 text-[11px] font-bold">Ver ofertas técnicas</Link></section>

      <section className="mt-6" aria-labelledby="highlights-title"><div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">Destacadas</p><h2 id="highlights-title" className="mt-1 text-[22px] font-semibold tracking-[-.045em]">Tres formas de revisar primero</h2><p className="mt-1 max-w-[620px] text-[11px] leading-5 text-[var(--ink-muted)]">Separadas por evidencia publicada, no por una evaluación personal.</p></div><Link href="/jobs?view=technical" className="button-link-secondary rounded-xl px-3 py-2 text-[11px] font-bold">Ver ofertas técnicas</Link></div><div className="grid gap-3 md:grid-cols-3">{evidenceBuckets.map((bucket) => <article key={bucket.id} className="min-w-0"><div className="mb-2"><p className="eyebrow">{bucket.eyebrow}</p><h3 className="mt-1 text-[15px] font-semibold tracking-[-.025em]">{bucket.title}</h3><p className="mt-1 min-h-[40px] text-[11px] leading-4 text-[var(--ink-muted)]">{bucket.description}</p></div>{bucket.job ? <JobCard job={bucket.job} compact /> : <div className="surface-card min-h-[130px] p-4 text-[11px] text-[var(--ink-muted)]">No hay una oferta con esta señal y los filtros actuales.</div>}</article>)}</div></section>

      <section className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,.55fr)]" id="oportunidades">
        <div>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">Catálogo técnico completo</p><h2 className="mt-1 text-[22px] font-semibold tracking-[-.045em]">Todas las coincidencias técnicas</h2></div><p className="text-[11px] text-[var(--ink-muted)]" aria-live="polite">{filteredJobs.length} {filteredJobs.length === 1 ? "resultado" : "resultados"}</p></div>
          {filteredJobs.length ? <><div className="grid gap-3 md:grid-cols-2">{visibleJobs.map((job) => <JobCard key={job.id} job={job} />)}</div><div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface-soft)] px-4 py-3"><p className="text-[11px] text-[var(--ink-muted)]">{visibleJobs.length ? `Mostrando ${highlightJobs.length} destacadas y ${visibleJobs.length} ofertas del catálogo.` : "Las destacadas reúnen todas las coincidencias visibles en esta vista."}</p><div className="flex flex-wrap gap-2"><Link href="/jobs" className="button-link-secondary rounded-xl px-3 py-2 text-[11px] font-bold">Explorar todo el catálogo</Link><Link href="/jobs?view=technical" className="button-link-secondary rounded-xl px-3 py-2 text-[11px] font-bold">Ver ofertas técnicas</Link></div></div></> : <div className="empty-state"><span className="empty-state-icon"><Icon name="search" size={18} /></span><h2 className="mt-4 text-[15px] font-semibold">No hay coincidencias</h2><p className="mt-2 text-[12px] text-[var(--ink-muted)]">Probá con otra palabra o quitá un filtro.</p><button type="button" onClick={() => { setQuery(""); setFilter("Todas"); setTag(null); }} className="button-link-secondary mt-5 rounded-xl px-4 py-2.5 text-[11px] font-bold">Limpiar búsqueda</button></div>}
        </div>
        <aside className="space-y-3">
          <section className="surface-card floating-card p-5"><div className="flex items-start justify-between gap-3"><div><p className="eyebrow">Fuentes</p><h2 className="mt-1 text-[17px] font-semibold">De dónde vienen</h2></div><Icon name="database" size={18} className="text-[var(--signal)]" /></div><div className="mt-5 space-y-3">{sourceGroups.map((source) => <div key={source.label} className="flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-[12px] text-[var(--foreground)]"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: sourceColors[source.label.toLowerCase().replace(" ", "")] ?? "#8bb7ae" }} />{source.label}</span><span className="rounded-full bg-[var(--surface-soft)] px-2 py-1 text-[10px] font-bold text-[var(--ink-muted)]">{source.count}</span></div>)}</div></section>
          <section className="surface-card floating-card p-5"><div className="flex items-start justify-between gap-3"><div><p className="eyebrow">Tecnologías</p><h2 className="mt-1 text-[17px] font-semibold">Filtrá por señal</h2></div><Icon name="sliders" size={18} className="text-[var(--signal)]" /></div><div className="mt-4 flex flex-wrap gap-2">{tags.map((item) => <button key={item} type="button" onClick={() => setTag(tag === item ? null : item)} aria-pressed={tag === item} className={`tag-chip ${tag === item ? "tag-chip-active" : ""}`}>{item}</button>)}</div></section>
        </aside>
      </section>
    </PageFrame>
  </>;
}
