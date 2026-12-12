import { connection } from "next/server";
import { AppShell, PageTopbar } from "@/components/app-shell";
import { DataOriginNotice, EmptyState, PageFrame, PageHeader } from "@/components/ui";
import { countJobsBySource } from "@/lib/jobs/query";
import { getJobsWithOrigin } from "@/lib/jobs/repository";

export const instant = false;

export default async function ProvidersPage() {
  await connection();
  const { jobs, origin } = await getJobsWithOrigin();
  const sources = countJobsBySource(jobs).sort((a, b) => b.count - a.count);
  return <AppShell current="providers">
    <PageTopbar eyebrow="Fuentes" />
    <PageFrame>
      <DataOriginNotice origin={origin} />
      <PageHeader eyebrow="Fuentes" title="Ofertas activas por fuente" description="Las importaciones manuales se agrupan por el sitio de la publicación original." />
      {sources.length ? <dl className="surface-card divide-y divide-[var(--line)] px-5">
        {sources.map(({ source, label, count }) => <div key={source} className="flex items-center justify-between gap-4 py-4 text-[14px]">
          <dt className="break-all">{label}</dt><dd className="font-bold text-[var(--signal-dark)]">{count}</dd>
        </div>)}
      </dl> : origin !== "fallback" && <EmptyState title="Sin fuentes activas" description="Las fuentes aparecerán al incorporar ofertas activas." />}
    </PageFrame>
  </AppShell>;
}
