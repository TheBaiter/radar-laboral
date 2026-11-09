import { AppShell } from "@/components/app-shell";
import { RadarDashboard } from "@/components/radar-dashboard";
import { getJobsWithOrigin } from "@/lib/jobs/repository";

export default async function Home() {
  const result = await getJobsWithOrigin();
  return <AppShell current="dashboard"><RadarDashboard jobs={result.jobs} origin={result.origin} /></AppShell>;
}
