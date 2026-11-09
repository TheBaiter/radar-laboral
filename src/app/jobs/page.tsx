import { AppShell } from "@/components/app-shell";
import { JobExplorer } from "@/components/job-explorer";
import { getJobs } from "@/lib/jobs/repository";

export default async function JobsPage() {
  return <AppShell current="jobs"><JobExplorer jobs={await getJobs()} /></AppShell>;
}
