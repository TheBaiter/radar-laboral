import { describe, expect, it } from "vitest";
import { demoJobs } from "./demo";
import { countJobsBySource, filterJobs, getJobSearchText, matchesJobQuery, sortJobs } from "./query";

describe("job query contract", () => {
  it("TC-056 builds one searchable projection from job identity fields", () => {
    expect(getJobSearchText(demoJobs[0])).toContain(demoJobs[0].title.toLowerCase());
    expect(getJobSearchText(demoJobs[0])).toContain(demoJobs[0].tags[0].toLowerCase());
  });

  it("TC-057 matches query, source aliases, mode, new, tag, and saved filters", () => {
    const job = demoJobs[0];
    expect(matchesJobQuery(job, { query: job.company.slice(0, 4), source: job.source, mode: job.workMode, isNew: job.isNew, tag: job.tags[0] })).toBe(true);
    expect(matchesJobQuery(job, { source: job.sourceLabel })).toBe(true);
    expect(matchesJobQuery(job, { query: "no existe" })).toBe(false);
    expect(matchesJobQuery(job, { mode: "Presencial" })).toBe(false);
    expect(matchesJobQuery(job, { isNew: !job.isNew })).toBe(false);
    expect(matchesJobQuery(job, { tag: "No existe" })).toBe(false);
    expect(matchesJobQuery(job, { savedOnly: true, savedIds: new Set([job.id]) })).toBe(true);
    expect(matchesJobQuery(job, { savedOnly: true, savedIds: new Set() })).toBe(false);
  });

  it("TC-058 filters without mutating the source collection", () => {
    const jobs = [...demoJobs];
    expect(filterJobs(jobs, { query: "React" }).length).toBeGreaterThan(0);
    expect(jobs).toEqual(demoJobs);
  });

  it("TC-059 sorts only by publication date without mutating the input", () => {
    const jobs = [...demoJobs];
    const recent = sortJobs(jobs, "recent");
    expect(new Date(recent[0].postedAt).getTime()).toBeGreaterThanOrEqual(new Date(recent[1].postedAt).getTime());
    expect(sortJobs([demoJobs[1], demoJobs[0]], "match" as "recent").map((job) => job.id)).toEqual([demoJobs[1].id, demoJobs[0].id]);
    expect(jobs).toEqual(demoJobs);
  });

  it("TC-060 counts each source in first-seen order", () => {
    expect(countJobsBySource(demoJobs)).toEqual([
      { source: "remotive", label: "Remotive", count: 2 },
      { source: "jobicy", label: "Jobicy", count: 2 },
      { source: "remoteok", label: "Remote OK", count: 1 },
    ]);
  });
});
