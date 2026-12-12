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

  it("TC-059 sorts by catalog entry without mutating the input", () => {
    const jobs = [...demoJobs];
    const recent = sortJobs(jobs, "recent");
    expect(recent).toHaveLength(jobs.length);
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

  it("groups reviewed offers by host, preserving legacy aliases and unknown hosts", () => {
    const job = { ...demoJobs[0], source: "manual-review", url: "https://www.one.test/1" };
    const jobs = [job, { ...job, url: "https://one.test/2" }, { ...job, url: "https://two.test/3" }];
    expect(countJobsBySource(jobs).map(group => [group.label, group.count])).toEqual([["one.test", 2], ["two.test", 1]]);
    expect(filterJobs(jobs, { source: "one.test" })).toHaveLength(2);
    expect(countJobsBySource([{ ...job, url: "mailto:unknown" }])[0].label).toBe(job.sourceLabel);
  });

  it("uses first save, then legacy observation with missing dates last and stable ID ties", () => {
    const job = { ...demoJobs[0], id: "b", discoveredAt: "2026-02-01", postedAt: "2026-02-01" };
    const lifecycle = { firstSavedAt: "2026-03-01T00:00:00.000Z", lastVerifiedAt: null, expiresAt: null, closedAt: null };
    const jobs = [job, { ...job, id: "a" }, { ...job, id: "c", lifecycle, postedAt: "2025-01-01" }, { ...job, id: "d", discoveredAt: "" }];
    expect(sortJobs(jobs, "recent").map(item => item.id)).toEqual(["c", "a", "b", "d"]);
  });
});
