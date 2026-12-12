"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Job } from "@/lib/jobs/types";
import { filterJobs, filterTechnicalProfile, sortJobs } from "@/lib/jobs/query";
import { catalogStatus } from "@/lib/jobs/catalog-lifecycle";
import { jobCatalogPath, jobDetailPath, type JobCatalogView } from "@/lib/jobs/routes";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/tooltip";
import { PageTopbar } from "./app-shell";
import { SaveJobButton } from "./save-job-button";
import { SelectOfferButton } from "./select-offer-button";
import { getSelectedResultCountLabel, getSelectedTabLabel, getSelectedViewState, refreshSelectedOffers, useSelectedOffers } from "./selected-offers-client";
import { useSavedJobIds } from "./local-preferences";
import { CompanyMark, EmptyState, Icon, PageFrame, PageHeader } from "./ui";

type ExplorerView = JobCatalogView;
type SortMode = "recent";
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
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("Todas las fuentes");
  const [sort, setSort] = useState<SortMode>("recent");
  const [view, setView] = useState<ExplorerView>(initialView);
  const [page, setPage] = useState(1);
  const savedIds = useSavedJobIds();
  const selected = useSelectedOffers();
  const selectedViewState = view === "selected" ? getSelectedViewState(selected) : "ready";
  const searchRef = useRef<HTMLInputElement>(null);

  const visibleCatalog = useMemo(() => view === "technical" ? filterTechnicalProfile(jobs) : jobs, [jobs, view]);
  const sources = ["Todas las fuentes", ...new Set(visibleCatalog.map((job) => job.sourceLabel))];
  const savedIdSet = useMemo(() => new Set(savedIds), [savedIds]);
  const filtered = useMemo(() => sortJobs(filterJobs(visibleCatalog, {
    query,
    source: source === "Todas las fuentes" ? "" : source,
    savedOnly: view === "saved",
    savedIds: savedIdSet,
  }), sort).filter((job) => view !== "selected" || selected.ids.includes(job.id)), [query, savedIdSet, sort, source, view, visibleCatalog, selected.ids]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / explorerPageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleJobs = filtered.slice((currentPage - 1) * explorerPageSize, currentPage * explorerPageSize);
  const resultCountLabel = view === "selected"
    ? getSelectedResultCountLabel(selected, filtered.length)
    : `${filtered.length} ${filtered.length === 1 ? "oportunidad" : "oportunidades"}`;

  function resetFilters() {
    setQuery("");
    setSource("Todas las fuentes");
    setSort("recent");
    setPage(1);
    searchRef.current?.focus();
  }

  function changeView(nextView: ExplorerView) {
    setView(nextView);
    setSource("Todas las fuentes");
    setPage(1);
    router.replace(jobCatalogPath(nextView), { scroll: false });
  }

  const headerActionLabel = view === "all" ? "Restablecer búsqueda" : "Mostrar todas las ofertas";

  return <>
    <PageTopbar eyebrow={view === "technical" ? "Filtro técnico" : view === "saved" ? "Guardados" : view === "selected" ? "Seleccionadas" : "Explorar"} />
    <PageFrame>
      {originNotice}
      <PageHeader eyebrow={view === "technical" ? "Criterios técnicos" : view === "saved" ? "Ofertas guardadas" : view === "selected" ? "Selecciones persistidas" : "Explorador"} title={view === "technical" ? "Ofertas técnicas para revisar primero." : view === "saved" ? "Volvé a las ofertas que guardaste." : view === "selected" ? "Ofertas seleccionadas para revisar." : "Ofertas para revisar."} description={view === "technical" ? "Backend, Full Stack, React/Next, Node/TypeScript, .NET/C#, API/ERP y ubicaciones LATAM publicadas." : "Buscá por rol, tecnología o empresa y filtrá el catálogo según los datos publicados."} action={<button type="button" onClick={() => { changeView("all"); resetFilters(); }} className="button-link"><Icon name="refresh" size={15} />{headerActionLabel}</button>} />
      <section className="surface-card mb-5 p-4" aria-label="Filtros de empleos">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px_190px_auto]">
          <label className="flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--line)] px-3 text-[12px] text-[var(--ink-muted)]"><Icon name="search" size={16} /><span className="sr-only">Buscar empleos</span><input type="search" ref={searchRef} value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Rol, tecnología o empresa" className="w-full bg-transparent outline-none placeholder:text-[#a3b0ad]" /></label>
          <label className="flex min-h-[42px] items-center rounded-xl border border-[var(--line)] px-3 text-[12px] text-[var(--ink-muted)]"><span className="sr-only">Filtrar por fuente</span><select value={source} onChange={(event) => { setSource(event.target.value); setPage(1); }} className="w-full bg-transparent outline-none"><option value="Todas las fuentes">Todas las fuentes</option>{sources.slice(1).map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label className="flex min-h-[42px] items-center rounded-xl border border-[var(--line)] px-3 text-[12px] text-[var(--ink-muted)]"><span className="sr-only">Ordenar resultados</span><select value={sort} onChange={(event) => setSort(event.target.value as SortMode)} className="w-full bg-transparent outline-none"><option value="recent">Más recientes</option></select></label>
          <Tooltip><TooltipTrigger asChild><button type="button" onClick={resetFilters} className="icon-button self-stretch" aria-label="Limpiar filtros"><Icon name="refresh" size={16} /></button></TooltipTrigger><TooltipContent>Limpiar filtros</TooltipContent></Tooltip>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3"><nav aria-label="Vistas del catálogo" className="flex items-center gap-2 text-[11px] text-[var(--ink-muted)]"><Link href={jobCatalogPath("all")} aria-current={view === "all" ? "page" : undefined} className={`rounded-full px-3 py-1.5 font-bold ${view === "all" ? "bg-[var(--signal-soft)] text-[var(--signal-dark)]" : "hover:bg-[var(--surface-soft)]"}`}>Todas</Link><Link href={jobCatalogPath("technical")} aria-current={view === "technical" ? "page" : undefined} className={`rounded-full px-3 py-1.5 font-bold ${view === "technical" ? "bg-[var(--signal-soft)] text-[var(--signal-dark)]" : "hover:bg-[var(--surface-soft)]"}`}>Técnicas</Link><Link href={jobCatalogPath("saved")} aria-current={view === "saved" ? "page" : undefined} className={`rounded-full px-3 py-1.5 font-bold ${view === "saved" ? "bg-[var(--signal-soft)] text-[var(--signal-dark)]" : "hover:bg-[var(--surface-soft)]"}`}>Guardadas</Link><Link href={jobCatalogPath("selected")} aria-current={view === "selected" ? "page" : undefined} className={`rounded-full px-3 py-1.5 font-bold ${view === "selected" ? "bg-[var(--signal-soft)] text-[var(--signal-dark)]" : "hover:bg-[var(--surface-soft)]"}`}>{getSelectedTabLabel(selected)}</Link></nav><p className="text-[11px] text-[var(--ink-muted)]" aria-live="polite">{resultCountLabel}</p></div>
      </section>

      {selectedViewState === "loading" ? <EmptyState role="status" title="Cargando selecciones" description="Consultando las selecciones guardadas en el archivo local." /> : selectedViewState === "unavailable" ? <EmptyState role="status" title="Selecciones no disponibles" description="No se pudo leer el archivo local. Las ofertas guardadas siguen siendo marcadores separados de este catálogo." /> : selectedViewState === "error" ? <EmptyState role="alert" title="No se pudieron cargar las selecciones" description="Reintentá la consulta para recuperar el estado persistido." action={<button type="button" onClick={() => { void refreshSelectedOffers(); }} className="button-link-secondary rounded-xl px-4 py-2.5 text-[11px] font-bold">Reintentar</button>} /> : filtered.length ? <div className="space-y-3">{visibleJobs.map((job) => <article key={job.id} className="surface-card p-5 transition-shadow hover:shadow-[0_12px_30px_rgba(29,56,50,.08)]"><div className="flex flex-wrap items-start gap-4"><CompanyMark company={job.company} /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><Link href={jobDetailPath(job.id)} className="text-[15px] font-semibold hover:text-[var(--signal-dark)]">{job.title}</Link>{job.isNew && <span className="rounded-full bg-[#fff1df] px-2 py-0.5 text-[9px] font-bold text-[#a56129]">Nueva</span>}</div><p className="mt-1 text-[12px] text-[var(--ink-muted)]">{job.company} <span className="mx-1 text-[#c0cdca]">·</span> {job.location} <span className="mx-1 text-[#c0cdca]">·</span> {job.sourceLabel}</p>{selected.statuses[job.id] && <p className="mt-2 text-[11px] text-[var(--ink-muted)]">Estado informado por operador externo: {statusLabels[selected.statuses[job.id]] ?? "Estado externo informado"}</p>}
       {job.lifecycle && <div className="mt-2 space-y-1 text-[11px] text-[var(--ink-muted)]"><p>Guardada: {job.lifecycle.firstSavedAt ? new Date(job.lifecycle.firstSavedAt).toLocaleDateString("es-AR") : "No registrada"} · Verificada: {job.lifecycle.lastVerifiedAt ? new Date(job.lifecycle.lastVerifiedAt).toLocaleDateString("es-AR") : "No registrada"}</p><a href={job.url} target="_blank" rel="noreferrer" className="break-all underline">{job.url}</a></div>}{(view === "saved" || view === "selected") && catalogStatus(job) !== "active" && !job.isFixture && <p className="mt-1 text-[11px] text-[var(--ink-muted)]">Histórica · {catalogStatus(job) === "closed" ? "Cerrada" : catalogStatus(job) === "expired" ? "Vencida" : "Requiere nueva verificación"}</p>}
       <div className="mt-3 flex flex-wrap gap-1.5">{job.tags.map((tag, index) => <span key={`${job.id}-${tag}-${index}`} className="rounded-md bg-[var(--surface-soft)] px-2 py-1 text-[10px] text-[var(--ink-muted)]">{tag}</span>)}</div></div><div className="flex flex-wrap items-start gap-2"><SaveJobButton job={job} compact /><SelectOfferButton job={job} compact /></div></div><div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-3"><span className="text-[11px] text-[var(--ink-muted)]">{job.salary ?? "Salario no informado"}</span><span className="text-[11px] text-[var(--ink-muted)]">{job.workMode}</span></div></article> )}</div> : <EmptyState title={view === "technical" ? "No hay coincidencias técnicas" : view === "saved" ? "Todavía no guardaste ofertas" : view === "selected" ? "No hay ofertas seleccionadas" : "No encontramos coincidencias"} description={view === "technical" ? "Probá con Todas para revisar el catálogo completo o ajustá la búsqueda." : view === "saved" ? "Usá el marcador en una oferta para conservarla en el catálogo local." : view === "selected" ? "Seleccioná una oferta desde el catálogo. La selección se guarda en el archivo local; cualquier postulación ocurre fuera de Radar Laboral." : "Probá con otra palabra, quitá un filtro o volvé a mostrar todas las oportunidades."} action={<button type="button" onClick={() => { changeView("all"); resetFilters(); }} className="button-link-secondary rounded-xl px-4 py-2.5 text-[11px] font-bold">Mostrar todas</button>} />}
      {filtered.length > explorerPageSize && <nav aria-label="Paginación de ofertas" className="mt-5 flex flex-wrap items-center justify-between gap-3"><button type="button" onClick={() => setPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="button-link-secondary rounded-xl px-3 py-2 text-[11px] font-bold">Anterior</button><p className="text-[11px] text-[var(--ink-muted)]">Página {currentPage} de {pageCount} · {filtered.length} resultados</p><button type="button" onClick={() => setPage(Math.min(pageCount, currentPage + 1))} disabled={currentPage === pageCount} className="button-link-secondary rounded-xl px-3 py-2 text-[11px] font-bold">Siguiente</button></nav>}
    </PageFrame>
  </>;
}
