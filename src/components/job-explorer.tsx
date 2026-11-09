"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Job } from "@/lib/jobs/types";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/tooltip";
import { PageTopbar } from "./app-shell";
import { SaveJobButton } from "./save-job-button";
import { useSavedJobIds } from "./local-preferences";
import { CompanyMark, EmptyState, Icon, PageFrame, PageHeader } from "./ui";

type ExplorerView = "all" | "saved";
type SortMode = "match" | "recent";

export function JobExplorer({ jobs, initialView = "all", originNotice }: { jobs: Job[]; initialView?: ExplorerView; originNotice?: ReactNode }) {
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("Todas las fuentes");
  const [sort, setSort] = useState<SortMode>("match");
  const [view, setView] = useState<ExplorerView>(initialView);
  const savedIds = useSavedJobIds();
  const searchRef = useRef<HTMLInputElement>(null);

  const sources = ["Todas las fuentes", ...new Set(jobs.map((job) => job.sourceLabel))];
  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const result = jobs.filter((job) => {
      const haystack = `${job.title} ${job.company} ${job.location} ${job.tags.join(" ")}`.toLowerCase();
      const matchesQuery = !normalizedQuery || haystack.includes(normalizedQuery);
      const matchesSource = source === "Todas las fuentes" || job.sourceLabel === source;
      const matchesView = view === "all" || savedIds.includes(job.id);
      return matchesQuery && matchesSource && matchesView;
    });
    return [...result].sort((a, b) => sort === "match" ? b.matchScore - a.matchScore : new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
  }, [jobs, query, savedIds, sort, source, view]);

  function resetFilters() {
    setQuery("");
    setSource("Todas las fuentes");
    setSort("match");
    searchRef.current?.focus();
  }

  return <>
    <PageTopbar eyebrow={view === "saved" ? "Guardados" : "Explorar empleos"} />
    <PageFrame>
      {originNotice}
      <PageHeader eyebrow={view === "saved" ? "Tu selección" : "Explorador"} title={view === "saved" ? "Volvé a las oportunidades que elegiste." : "Ofertas para mirar de cerca."} description="Buscá por rol, tecnología o empresa y ordená el resultado según lo que necesitás revisar ahora." action={<button type="button" onClick={() => { setView("all"); resetFilters(); }} className="button-link"><Icon name="refresh" size={15} />Nueva búsqueda</button>} />
      <section className="surface-card mb-5 p-4" aria-label="Filtros de empleos">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px_190px_auto]">
          <label className="flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--line)] px-3 text-[12px] text-[var(--ink-muted)]"><Icon name="search" size={16} /><span className="sr-only">Buscar empleos</span><input type="search" ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rol, tecnología o empresa" className="w-full bg-transparent outline-none placeholder:text-[#a3b0ad]" /></label>
          <label className="flex min-h-[42px] items-center rounded-xl border border-[var(--line)] px-3 text-[12px] text-[var(--ink-muted)]"><span className="sr-only">Filtrar por fuente</span><select value={source} onChange={(event) => setSource(event.target.value)} className="w-full bg-transparent outline-none"><option value="Todas las fuentes">Todas las fuentes</option>{sources.slice(1).map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label className="flex min-h-[42px] items-center rounded-xl border border-[var(--line)] px-3 text-[12px] text-[var(--ink-muted)]"><span className="sr-only">Ordenar resultados</span><select value={sort} onChange={(event) => setSort(event.target.value as SortMode)} className="w-full bg-transparent outline-none"><option value="match">Más relevantes</option><option value="recent">Más recientes</option></select></label>
          <Tooltip><TooltipTrigger asChild><button type="button" onClick={resetFilters} className="icon-button self-stretch" aria-label="Limpiar filtros"><Icon name="filter" size={16} /></button></TooltipTrigger><TooltipContent>Limpiar filtros</TooltipContent></Tooltip>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3"><div className="flex items-center gap-2 text-[11px] text-[var(--ink-muted)]"><button type="button" onClick={() => setView("all")} aria-pressed={view === "all"} className={`rounded-full px-3 py-1.5 font-bold ${view === "all" ? "bg-[var(--signal-soft)] text-[var(--signal-dark)]" : "hover:bg-[var(--surface-soft)]"}`}>Todas</button><button type="button" onClick={() => setView("saved")} aria-pressed={view === "saved"} className={`rounded-full px-3 py-1.5 font-bold ${view === "saved" ? "bg-[var(--signal-soft)] text-[var(--signal-dark)]" : "hover:bg-[var(--surface-soft)]"}`}>Guardadas</button></div><p className="text-[11px] text-[var(--ink-muted)]" aria-live="polite">{filtered.length} {filtered.length === 1 ? "oportunidad" : "oportunidades"}</p></div>
      </section>

      {filtered.length ? <div className="space-y-3">{filtered.map((job) => <article key={job.id} className="surface-card p-5 transition-shadow hover:shadow-[0_12px_30px_rgba(29,56,50,.08)]"><div className="flex flex-wrap items-start gap-4"><CompanyMark company={job.company} /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><Link href={`/jobs/${job.id}`} className="text-[15px] font-semibold hover:text-[var(--signal-dark)]">{job.title}</Link>{job.isNew && <span className="rounded-full bg-[#fff1df] px-2 py-0.5 text-[9px] font-bold text-[#a56129]">Nueva</span>}</div><p className="mt-1 text-[12px] text-[var(--ink-muted)]">{job.company} <span className="mx-1 text-[#c0cdca]">·</span> {job.location} <span className="mx-1 text-[#c0cdca]">·</span> {job.sourceLabel}</p><div className="mt-3 flex flex-wrap gap-1.5">{job.tags.map((tag) => <span key={tag} className="rounded-md bg-[var(--surface-soft)] px-2 py-1 text-[10px] text-[var(--ink-muted)]">{tag}</span>)}</div></div><div className="flex items-start gap-3"><div className="text-right"><span className="block text-[16px] font-bold text-[var(--signal-dark)]">{job.matchScore}%</span><span className="text-[10px] text-[var(--ink-muted)]">match</span></div><SaveJobButton job={job} compact /></div></div><div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-3"><span className="text-[11px] text-[var(--ink-muted)]">{job.salary ?? "Salario no informado"}</span><span className="text-[11px] text-[var(--ink-muted)]">{job.workMode}</span></div></article>)}</div> : <EmptyState title={view === "saved" ? "Todavía no guardaste ofertas" : "No encontramos coincidencias"} description={view === "saved" ? "Usá el marcador en una oferta para tenerla a mano en este navegador." : "Probá con otra palabra, quitá un filtro o volvé a mostrar todas las oportunidades."} action={<button type="button" onClick={() => { setView("all"); resetFilters(); }} className="button-link-secondary rounded-xl px-4 py-2.5 text-[11px] font-bold">Mostrar todas</button>} />}
    </PageFrame>
  </>;
}
