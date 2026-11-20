import type { Job } from "./types";

/** Keeps list routes light while the detail route retains the complete description. */
export const listDescriptionLimit = 320;

export function toListJob(job: Job): Job {
  if (job.description.length <= listDescriptionLimit) return job;
  return { ...job, description: `${job.description.slice(0, listDescriptionLimit - 1).trimEnd()}…` };
}

export function toListJobs(jobs: Job[]): Job[] {
  return jobs.map(toListJob);
}
