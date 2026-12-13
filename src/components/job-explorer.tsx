"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { FeedPage, FeedPost } from "@/lib/jobs/list-projection";
import { useFeed } from "./use-feed";
import { jobDetailPath } from "@/lib/jobs/routes";
import { JobDialog } from "./job-dialog";
import { EmptyState, Icon, PageFrame, PostSkeleton } from "./ui";

/** The title link covers the post, except for the independent source link. */
function OfferPost({ job, open }: { job: FeedPost; open: (id: string) => void }) {
  return <article className="offer-post" aria-label={job.title}>
    <header>
      <div className="min-w-0">
        <p className="company">{job.company}</p>
        <a href={job.url} target="_blank" rel="noreferrer" className="source">
          {job.source}<Icon name="arrow-up-right" size={14} />
        </a>
      </div>
      {job.isNew && <span className="new-label">Nueva</span>}
    </header>
    <h2>
      <Link href={jobDetailPath(job.id)} prefetch={false} aria-haspopup="dialog" className="job-title"
        onNavigate={event => { event.preventDefault(); open(job.id); }}>
        {job.title}
      </Link>
    </h2>
    <footer>
      <span className="place"><Icon name="pin" size={16} /><span>{job.location}</span></span>
      <span className="mode" data-mode={job.workMode}>{job.workMode}</span>
      <span className="post-detail" aria-hidden="true">Ver detalles<Icon name="chevron" size={16} /></span>
    </footer>
  </article>;
}

/** One transient filter set for both routes. Unchanged snapshots preserve scroll depth. */
export function JobExplorer({ initial, sources, revision }: {
  initial: FeedPage;
  sources: string[];
  revision: string;
}) {
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("");
  const [mode, setMode] = useState("");
  const [onlyNew, setOnlyNew] = useState(false);
  const [openId, setOpenId] = useState<string>();
  const [expanded, setExpanded] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const hasFilters = Boolean(query || source || mode || onlyNew);
  const filters = hasFilters
    ? new URLSearchParams({ q: query, source, mode, fresh: onlyNew ? "1" : "0" }).toString() : "";
  const { page, status, hasMore, more, load } = useFeed(initial, revision, filters);
  const options = source && !sources.includes(source) ? [...sources, source] : sources;

  function resetFilters() {
    setQuery("");
    setSource("");
    setMode("");
    setOnlyNew(false);
    search.current?.focus();
  }

  return <PageFrame className="feed">
    <div className="catalog-head">
      <h1 className="page-title">Ofertas activas</h1>
      <span className="count" aria-live="polite">{page && <>
        {page.count.toLocaleString("es-AR", { useGrouping: true })}<span className="sr-only">{page.count === 1 ? " oportunidad" : " oportunidades"}</span>
      </>}</span>
    </div>
    <section className="filters" aria-label="Filtros de empleos">
      <label className="search-box">
        <Icon name="search" size={20} />
        <input type="search" maxLength={100} ref={search} aria-label="Buscar empleos" value={query}
          placeholder="Buscar por puesto, empresa, ubicación o etiqueta"
          onChange={event => setQuery(event.target.value)} />
      </label>
      <button className="filter-toggle" aria-expanded={expanded} aria-controls="options" onClick={() => setExpanded(!expanded)}>
        <Icon name="sliders" size={17} /> Filtros{(source || mode || onlyNew) && ` (${[source, mode, onlyNew].filter(Boolean).length})`}
      </button>
      {hasFilters && <button className="clear" aria-label="Limpiar filtros" onClick={resetFilters}>Limpiar</button>}
      <div id="options" hidden={!expanded}>
        <label className="select-box">
          <select aria-label="Filtrar por modalidad" value={mode}
            onChange={event => setMode(event.target.value)}>
            <option value="">Todas las modalidades</option>
            {["Remoto", "Híbrido", "Presencial", "No informado"].map(item => <option key={item}>{item}</option>)}
          </select>
          <Icon name="down" size={16} />
        </label>
        <label className="select-box">
          <select aria-label="Filtrar por fuente" value={source}
            onChange={event => setSource(event.target.value)}>
            <option value="">Todas las fuentes</option>
            {options.map(item => <option key={item}>{item}</option>)}
          </select>
          <Icon name="down" size={16} />
        </label>
        <button className="new-toggle" aria-pressed={onlyNew}
          onClick={() => setOnlyNew(!onlyNew)}>
          <span aria-hidden="true">{onlyNew && <Icon name="check" size={14} />}</span>Nuevas
        </button>
      </div>
    </section>
    {page && (page.jobs.length ? <section aria-label="Publicaciones de empleo" className="posts">
      {page.jobs.map(job => <OfferPost key={job.id} job={job} open={setOpenId} />)}
    </section> : <EmptyState
      title={hasFilters ? "No hay coincidencias" : "No hay ofertas activas"}
      description={hasFilters ? "Probá con otra palabra o quitá un filtro." : "Las nuevas ofertas aparecerán acá cuando se incorporen al catálogo."}
    />)}
    {status === "loading" && <PostSkeleton count={page ? 1 : 3} />}
    {status === "error" ? <div className="feed-error" role="alert">
      No se pudieron cargar las ofertas. <button className="clear" onClick={load}>Reintentar</button>
    </div> : hasMore && status === "ready" && <button ref={more} className="more" onClick={load}>Mostrar más ofertas</button>}
    {openId && <JobDialog key={openId} id={openId} revision={revision} onDismiss={() => setOpenId(undefined)} />}
  </PageFrame>;
}
