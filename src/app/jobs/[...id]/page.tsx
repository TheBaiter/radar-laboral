import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { Icon, PageFrame, PostSkeleton } from "@/components/ui";
import { getJobsWithOrigin } from "@/lib/jobs/repository";
import { jobDetailIdCandidates } from "@/lib/jobs/routes";
import { JobDetailContent } from "@/components/job-detail";

export default function JobDetailPage({ params }: { params: Promise<{ id: string[] }> }) {
  return <Suspense fallback={<AppShell><PageFrame><PostSkeleton count={1} label="Cargando detalle" /></PageFrame></AppShell>}><JobDetail params={params} /></Suspense>;
}

async function JobDetail({ params }: { params: Promise<{ id: string[] }> }) {
  await connection();
  const { id: idSegments } = await params;
  const result = await getJobsWithOrigin();
  const job = result.jobs.find((item) => jobDetailIdCandidates(idSegments).includes(item.id));
  if (result.origin === "fallback") return <AppShell origin="fallback" />;
  if (!job) notFound();
  return <AppShell origin={result.origin}>
    <PageFrame className="detail">
      <Link href="/" className="back">
        <Icon name="chevron" size={16} className="rotate-180" />Volver a las ofertas
      </Link>
      <JobDetailContent job={job} />
    </PageFrame>
  </AppShell>;
}
