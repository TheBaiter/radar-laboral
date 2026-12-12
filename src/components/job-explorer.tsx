"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Job } from "@/lib/jobs/types";
import { filterJobs, sourceName } from "@/lib/jobs/query";

import { jobCatalogPath, jobDetailPath, type JobCatalogView } from "@/lib/jobs/routes";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/tooltip";
import { PageTopbar } from "./app-shell";
import { SaveJobButton } from "./save-job-button";
import { SelectOfferButton } from "./select-offer-button";
import { getSelectedResultCountLabel, getSelectedTabLabel, getSelectedViewState, refreshSelectedOffers, useSelectedOffers } from "./selected-offers-client";
import { useSavedJobIds } from "./local-preferences";
import { CompanyMark, EmptyState, Icon, PageFrame, PageHeader } from "./ui";

type ExplorerView = JobCatalogView;

const explorerPageSize = 24;
const statusLabels: Record<string, string> = {
  sent_by_external_operator: "Envío informado (entrega no verificada)",
  reply_received: "Respuesta informada por operador",
  delivery_failed: "Entrega fallida informada",
  manual_action_required: "Requiere revisión externa",
  failed: "Error reportado por operador",
  cancelled: "Operación externa cancelada",
};

/** Owns transient exploration state and delegates matching/sorting to the shared job query contract. */
export function JobExplorer({ jobs, initialView = "all", originNotice }: { jobs: Job[]; initialView?: ExplorerView; originNotice?: ReactNode }) {
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("Todas las fuentes");
  const view = initialView;
  const [page, setPage] = useState(1);
  const savedIds = useSavedJobIds();
  const selected = useSelectedOffers();
  const selectedViewState = view === "selected" ? getSelectedViewState(selected) : "ready";
  const searchRef = useRef<HTMLInputElement>(null);

  const sources = [...new Set(jobs.map(sourceName))];
  if (source !== "Todas las fuentes" && !sources.includes(source)) sources.push(source);
  const savedIdSet = useMemo(() => new Set(savedIds), [savedIds]);
  const filtered = useMemo(() => filterJobs(jobs, {
    query,
    source: source === "Todas las fuentes" ? "" : source,
    savedOnly: view === "saved",
    savedIds: savedIdSet,
  }).filter((job) => view !== "selected" || selected.ids.includes(job.id)), [query, savedIdSet, source, view, jobs, selected.ids]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / explorerPageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleJobs = filtered.slice((currentPage - 1) * explorerPageSize, currentPage * explorerPageSize);
  const resultCountLabel = view === "selected"
    ? getSelectedResultCountLabel(selected, filtered.length)
    : `${filtered.length} ${filtered.length === 1 ? "oportunidad" : "oportunidades"}`;

  const hasFilters = Boolean(query || source !== "Todas las fuentes");

  function resetFilters() {
    setQuery("");
    setSource("Todas las fuentes");
    setPage(1);
    searchRef.current?.focus();
  }

  return <>
    <PageTopbar eyebrow={view === "archive" ? "Históricas" : view === "saved" ? "Guardados" : view === "selected" ? "Seleccionadas" : "Explorar"} />
    <PageFrame>
      {originNotice}
      <PageHeader eyebrow="Catálogo" title={view === "archive" ? "Ofertas históricas" : view === "saved" ? "Ofertas guardadas" : view === "selected" ? "Ofertas seleccionadas" : "Ofertas activas"}
        description={view === "archive" ? "Ofertas cerradas, vencidas o pendientes de una nueva verificación." : "Las incorporaciones más recientes aparecen primero."} />
      <section className="surface-card mb-5 p-4" aria-label="Filtros de empleos">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_260px_auto]">
          <label className="flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--line)] px-3 text-[12px] text-[var(--ink-muted)]"><Icon name="search" size={16} /><span className="sr-only">Buscar empleos</span><input type="search" ref={searchRef} value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Puesto, empresa, ubicación o etiqueta" className="w-full bg-transparent outline-none placeholder:text-[#a3b0ad]" /></label>
          <label className="flex min-h-[42px] items-center rounded-xl border border-[var(--line)] px-3 text-[12px] text-[var(--ink-muted)]"><span className="sr-only">Filtrar por fuente</span><select value={source} onChange={(event) => { setSource(event.target.value); setPage(1); }} className="w-full bg-transparent outline-none"><option value="Todas las fuentes">Todas las fuentes</option>{sources.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <Tooltip><TooltipTrigger asChild><button type="button" onClick={resetFilters} className="icon-button self-stretch" aria-label="Limpiar filtros"><Icon name="close" size={16} /></button></TooltipTrigger><TooltipContent>Limpiar filtros</TooltipContent></Tooltip>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3"><nav aria-label="Vistas del catálogo" className="flex items-center gap-2 text-[11px] text-[var(--ink-muted)]"><Link href={jobCatalogPath("all")} aria-current={view === "all" ? "page" : undefined} className={`rounded-full px-3 py-1.5 font-bold ${view === "all" ? "bg-[var(--signal-soft)] text-[var(--signal-dark)]" : "hover:bg-[var(--surface-soft)]"}`}>Activas</Link><Link href={jobCatalogPath("archive")} aria-current={view === "archive" ? "page" : undefined} className={`rounded-full px-3 py-1.5 font-bold ${view === "archive" ? "bg-[var(--signal-soft)] text-[var(--signal-dark)]" : "hover:bg-[var(--surface-soft)]"}`}>Históricas</Link><Link href={jobCatalogPath("saved")} aria-current={view === "saved" ? "page" : undefined} className={`rounded-full px-3 py-1.5 font-bold ${view === "saved" ? "bg-[var(--signal-soft)] text-[var(--signal-dark)]" : "hover:bg-[var(--surface-soft)]"}`}>Guardadas</Link><Link href={jobCatalogPath("selected")} aria-current={view === "selected" ? "page" : undefined} className={`rounded-full px-3 py-1.5 font-bold ${view === "selected" ? "bg-[var(--signal-soft)] text-[var(--signal-dark)]" : "hover:bg-[var(--surface-soft)]"}`}>{getSelectedTabLabel(selected)}</Link></nav><p className="text-[11px] text-[var(--ink-muted)]" aria-live="polite">{resultCountLabel}</p></div>
      </section>

      {selectedViewState === "loading" ? <EmptyState role="status" title="Cargando selecciones" description="Consultando las selecciones guardadas en el archivo local." /> : selectedViewState === "unavailable" ? <EmptyState role="status" title="Selecciones no disponibles" description="No se pudo leer el archivo local. Las ofertas guardadas siguen siendo marcadores separados de este catálogo." /> : selectedViewState === "error" ? <EmptyState role="alert" title="No se pudieron cargar las selecciones" description="Reintentá la consulta para recuperar el estado persistido." action={<button type="button" onClick={() => { void refreshSelectedOffers(); }} className="button-link-secondary rounded-xl px-4 py-2.5 text-[11px] font-bold">Reintentar</button>} /> : filtered.length ? <div className="space-y-3">{visibleJobs.map((job) => <article key={job.id} className="surface-card [overflow-wrap:anywhere] p-5 transition-shadow hover:shadow-[0_12px_30px_rgba(29,56,50,.08)]"><div className="flex flex-wrap items-start gap-4"><CompanyMark company={job.company} /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><Link href={jobDetailPath(job.id)} className="text-[15px] font-semibold hover:text-[var(--signal-dark)]">{job.title}</Link>{job.isNew && <span className="rounded-full bg-[#fff1df] px-2 py-0.5 text-[9px] font-bold text-[#a56129]">Nueva</span>}</div><p className="mt-1 text-[12px] text-[var(--ink-muted)]">{job.company} <span className="mx-1 text-[#c0cdca]">·</span> {job.location} <span className="mx-1 text-[#c0cdca]">·</span> {sourceName(job)}</p>{selected.statuses[job.id] && <p className="mt-2 text-[11px] text-[var(--ink-muted)]">Estado informado por operador externo: {statusLabels[selected.statuses[job.id]] ?? "Estado externo informado"}</p>}
       {job.lifecycle && <div className="mt-2 space-y-1 text-[11px] text-[var(--ink-muted)]"><p>Ingreso: {job.lifecycle.firstSavedAt ? new Date(job.lifecycle.firstSavedAt).toLocaleDateString("es-AR") : "No registrado"} · Verificada: {job.lifecycle.lastVerifiedAt ? new Date(job.lifecycle.lastVerifiedAt).toLocaleDateString("es-AR") : "No registrada"}</p><a href={job.url} target="_blank" rel="noreferrer" className="break-all underline">{job.url}</a></div>}{job.catalogStatus && job.catalogStatus !== "active" && !job.isFixture && <p className="mt-1 text-[11px] text-[var(--ink-muted)]">Histórica · {job.catalogStatus === "closed" ? "Cerrada" : job.catalogStatus === "expired" ? "Vencida" : "Requiere nueva verificación"}</p>}
       <div className="mt-3 flex flex-wrap gap-1.5">{job.tags.map((tag, index) => <span key={`${job.id}-${tag}-${index}`} className="rounded-md bg-[var(--surface-soft)] px-2 py-1 text-[10px] text-[var(--ink-muted)]">{tag}</span>)}</div></div><div className="flex flex-wrap items-start gap-2"><SaveJobButton job={job} compact /><SelectOfferButton job={job} compact /></div></div><div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-3"><span className="text-[11px] text-[var(--ink-muted)]">{job.salary ?? "Salario no informado"}</span><span className="text-[11px] text-[var(--ink-muted)]">{job.workMode}</span></div></article> )}</div> : <EmptyState
        title={hasFilters ? "No hay coincidencias" : view === "archive" ? "No hay ofertas históricas" : view === "saved" ? "No hay ofertas guardadas" : view === "selected" ? "No hay ofertas seleccionadas" : "No hay ofertas activas"}
        description={hasFilters ? "Probá con otra palabra o quitá un filtro." : view === "all" ? "Podés consultar el archivo histórico o importar un lote." : "Consultá las ofertas activas del catálogo."}
        action={hasFilters ? <button type="button" onClick={resetFilters} className="button-link">Limpiar filtros</button> :
          <Link className="button-link" href={view === "all" ? "/settings" : "/jobs"}>{view === "all" ? "Cómo importar ofertas" : "Ver activas"}</Link>}
      />}
      {filtered.length > explorerPageSize && <nav aria-label="Paginación de ofertas" className="mt-5 flex flex-wrap items-center justify-between gap-3"><button type="button" onClick={() => setPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="button-link-secondary rounded-xl px-3 py-2 text-[11px] font-bold">Anterior</button><p className="text-[11px] text-[var(--ink-muted)]">Página {currentPage} de {pageCount} · {filtered.length} resultados</p><button type="button" onClick={() => setPage(Math.min(pageCount, currentPage + 1))} disabled={currentPage === pageCount} className="button-link-secondary rounded-xl px-3 py-2 text-[11px] font-bold">Siguiente</button></nav>}
    </PageFrame>
  </>;
}
