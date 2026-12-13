"use client";

import { useEffect, useRef, useState } from "react";
import type { Job } from "@/lib/jobs/types";
import { jobDetailPath } from "@/lib/jobs/routes";
import { JobDetailContent } from "./job-detail";
import { Icon, PostSkeleton } from "./ui";

/** Native modal owns dismissal and focus restoration. Read only one full description. */
export function JobDialog({ id, revision, onDismiss }: {
  id: string;
  revision: string;
  onDismiss: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [detail, setDetail] = useState<Job | null | "error">();

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function loadDetail() {
      try {
        const response = await fetch("/api/jobs?id=" + encodeURIComponent(id), { signal: controller.signal });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!controller.signal.aborted) setDetail(data.jobs[0] ?? null);
      } catch {
        if (!controller.signal.aborted) setDetail("error");
      }
    }
    void loadDetail();
    return () => controller.abort();
  }, [id, revision]);

  return <dialog ref={dialog} className="detail reader" aria-label="Detalle de la oferta"
    onClose={event => { if (!event.currentTarget.open) onDismiss(); }}
    onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
    <div className="reader-body">
      <button className="dismiss" aria-label="Cerrar detalle" onClick={() => dialog.current?.close()}>
        <Icon name="close" size={20} />
      </button>
      {detail === null ? <p role="status">Esta oferta ya no está disponible.</p>
        : detail === "error" ? <p role="alert">No pudimos cargar el detalle. <a className="underline" href={jobDetailPath(id)}>Abrir la ficha</a></p>
        : detail ? <JobDetailContent job={detail} /> : <PostSkeleton count={1} label="Cargando oferta" />}
    </div>
  </dialog>;
}
