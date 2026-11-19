import { Suspense } from "react";
import { AppShell, PageTopbar } from "@/components/app-shell";
import { JobExplorer } from "@/components/job-explorer";
import { DataOriginNotice, PageFrame, PageSkeleton } from "@/components/ui";
import { getJobsWithOrigin } from "@/lib/jobs/repository";

type JobsPageProps = { searchParams?: Promise<{ view?: string | string[] }> };

export default function JobsPage(props: JobsPageProps) {
  return <Suspense fallback={<AppShell current="jobs"><PageTopbar eyebrow="Explorar empleos" /><PageFrame><PageSkeleton label="Cargando oportunidades" /></PageFrame></AppShell>}><JobsContent {...props} /></Suspense>;
}

async function JobsContent({ searchParams }: JobsPageProps) {
  const jobsPromise = getJobsWithOrigin();
  const params = searchParams ? await searchParams : {};
  const result = await jobsPromise;
  const view = params.view === "saved" ? "saved" : params.view === "selected" ? "selected" : "all";
  return <AppShell current={view === "saved" ? "saved" : "jobs"}><JobExplorer key={view} jobs={result.jobs} initialView={view} originNotice={<DataOriginNotice origin={result.origin} />} /></AppShell>;
}
