import { Suspense } from "react";
import { connection } from "next/server";
import { AppShell, PageTopbar } from "@/components/app-shell";
import { JobExplorer } from "@/components/job-explorer";
import { DataOriginNotice, PageFrame, PageSkeleton } from "@/components/ui";
import { getJobsWithOrigin } from "@/lib/jobs/repository";
import { toListJobs } from "@/lib/jobs/list-projection";

type JobsPageProps = { searchParams?: Promise<{ view?: string | string[] }> };

export default function JobsPage(props: JobsPageProps) {
  return <Suspense fallback={<AppShell current="jobs"><PageTopbar eyebrow="Explorar empleos" /><PageFrame><PageSkeleton label="Cargando oportunidades" /></PageFrame></AppShell>}><JobsContent {...props} /></Suspense>;
}

async function JobsContent({ searchParams }: JobsPageProps) {
  await connection();
  const params = searchParams ? await searchParams : {};
  const view = params.view === "archive" ? "archive" : params.view === "saved" ? "saved" : params.view === "selected" ? "selected" : "all";
  const result = await getJobsWithOrigin({ archiveOnly: view === "archive", includeArchived: view === "saved" || view === "selected" });
  if (result.origin === "fallback") return <AppShell current="jobs"><PageFrame><DataOriginNotice origin={result.origin} /></PageFrame></AppShell>;
  return <AppShell current={view === "saved" ? "saved" : "jobs"}><JobExplorer key={view} jobs={toListJobs(result.jobs)} initialView={view} originNotice={<DataOriginNotice origin={result.origin} />} /></AppShell>;
}
