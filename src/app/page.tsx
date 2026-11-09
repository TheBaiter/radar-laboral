import { AppShell } from "@/components/app-shell";
import { RadarDashboard } from "@/components/radar-dashboard";
import { getDataOrigin, getJobs } from "@/lib/jobs/repository";

export default async function Home() {
  const jobs = await getJobs();
  return <AppShell current="dashboard"><RadarDashboard jobs={jobs} origin={getDataOrigin()} /></AppShell>;
}
