import { createHash } from "node:crypto";
import { sourceName } from "@/lib/jobs/query";
import { Suspense } from "react";
import { connection } from "next/server";
import { AppShell } from "@/components/app-shell";
import { JobExplorer } from "@/components/job-explorer";
import { PageFrame, PageSkeleton } from "@/components/ui";
import { getJobsWithOrigin } from "@/lib/jobs/repository";
import { feedPage } from "@/lib/jobs/list-projection";

/** Both URLs read only the current active projection. */
export default function JobsPage() {
  return <Suspense fallback={<AppShell><PageFrame className="feed"><PageSkeleton label="Cargando ofertas" /></PageFrame></AppShell>}>
    <JobsContent />
  </Suspense>;
}

async function JobsContent() {
  await connection();
  const result = await getJobsWithOrigin();
  // A focus refresh with unchanged data must not collapse the loaded posts.
  const revision = createHash("sha256").update(JSON.stringify(result.jobs)).digest("hex");
  const sources = [...new Set(result.jobs.map(sourceName))].sort();
  return <AppShell origin={result.origin}>
    <JobExplorer initial={feedPage(result.jobs)} sources={sources} revision={revision} />
  </AppShell>;
}
