import type { Job } from "@/lib/jobs/types";
import { sourceName } from "@/lib/jobs/query";
import { Icon } from "./ui";

/** Complete record shared by the floating reader and direct URL. */
export function JobDetailContent({ job }: { job: Job }) {
  const postedLabel = !Number.isFinite(Date.parse(job.postedAt)) || job.postedAt === "1970-01-01T00:00:00.000Z"
    ? "No informada"
    : new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(job.postedAt));

  return <article className="surface-card">
    <div className="flex items-start gap-5">
      <div className="min-w-0 flex-1">
        <h1 id="detail-title" className="page-title">{job.title}</h1>
        <p className="mt-2">{job.company} · {job.workMode}</p>
      </div>
      <a href={job.url} target="_blank" rel="noreferrer" className="button-link">
        Abrir publicación original <Icon name="external-link" size={16} />
      </a>
    </div>
    <dl>
      <div><dt>Fuente</dt><dd>{sourceName(job)}</dd></div>
      <div><dt>Publicación</dt><dd>{postedLabel}</dd></div>
      <div><dt>Salario</dt><dd>{job.salary ?? "No informado"}</dd></div>
      <div className="col-span-full"><dt>Ubicación</dt><dd>{job.location}</dd></div>
    </dl>
    {job.description && <section><h2>Sobre esta oferta</h2><p className="whitespace-pre-line">{job.description}</p></section>}
    {!!job.tags.length && <ul>{[...new Set(job.tags)].map(tag => <li key={tag}>{tag}</li>)}</ul>}
    {!job.isFixture && <footer>
      <p>Ingreso al catálogo: {job.lifecycle?.firstSavedAt ? new Date(job.lifecycle.firstSavedAt).toLocaleString("es-AR", { hour12: false }) : "No registrado"}</p>
      <p>Última verificación informada: {job.lifecycle?.lastVerifiedAt ? new Date(job.lifecycle.lastVerifiedAt).toLocaleString("es-AR", { hour12: false }) : "No registrada"}</p>
    </footer>}
    {job.source === "himalayas" && <a className="source mt-5" href="https://himalayas.app" target="_blank" rel="noreferrer">Himalayas</a>}
  </article>;
}
