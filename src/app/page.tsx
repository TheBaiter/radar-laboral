import { connection } from "next/server";
import { AppShell } from "@/components/app-shell";
import { RadarDashboard } from "@/components/radar-dashboard";
import { getJobsWithOrigin } from "@/lib/jobs/repository";
import { toListJobs } from "@/lib/jobs/list-projection";

export default async function Home() {
  await connection();
  const result = await getJobsWithOrigin();
  return <AppShell current="dashboard"><RadarDashboard jobs={toListJobs(result.jobs)} origin={result.origin} /></AppShell>;
}
