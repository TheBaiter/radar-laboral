import { describe, expect, it } from "vitest";
import { demoJobs } from "./demo";
import { countJobsBySource, filterJobs, filterTechnicalProfile, getJobSearchText, getTechnicalHighlights, matchesJobQuery, matchesTechnicalProfile, sortJobs } from "./query";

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

  it("TC-061 keeps technical LATAM matches without personal scoring", () => {
    const matchingJob = {
      ...demoJobs[0],
      title: "Backend .NET and React Developer",
      location: "Argentina",
      tags: [".NET", "React", "API"],
    };
    const outOfRegionJob = { ...matchingJob, location: "United States" };
    const ambiguousGlobalJob = { ...matchingJob, location: "Worldwide" };
    const caribbeanJob = { ...matchingJob, location: "Dominican Republic" };
    const spanishJob = { ...matchingJob, title: "Desarrollador React", location: "México", tags: ["Frontend"], description: "Desarrollo de APIs con TypeScript" };
    const cordobaJob = { ...matchingJob, title: "Software developer", location: "Córdoba, Córdoba", tags: ["Node.js", "API"] };
    const cabaLeadJob = { ...matchingJob, title: "Líder Técnico .NET / Next.js", location: "Retiro, Capital Federal", tags: ["Technical Lead", ".NET", "Next.js"] };
    const falsePositiveJob = { ...matchingJob, title: "Capital Developer", location: "Argentina", tags: ["Finance"], description: "Operations and reporting" };
    const apiOnlyJob = { ...matchingJob, title: "Backend Developer", location: "Perú", tags: [], description: "Builds one internal API" };
    expect(matchesTechnicalProfile(matchingJob)).toBe(true);
    expect(matchesTechnicalProfile(outOfRegionJob)).toBe(false);
    expect(matchesTechnicalProfile(ambiguousGlobalJob)).toBe(false);
    expect(matchesTechnicalProfile(caribbeanJob)).toBe(true);
    expect(matchesTechnicalProfile(spanishJob)).toBe(true);
    expect(matchesTechnicalProfile(cordobaJob)).toBe(true);
    expect(matchesTechnicalProfile(cabaLeadJob)).toBe(true);
    expect(matchesTechnicalProfile(falsePositiveJob)).toBe(false);
    expect(matchesTechnicalProfile(apiOnlyJob)).toBe(false);
    expect(filterTechnicalProfile([matchingJob, outOfRegionJob, ambiguousGlobalJob, falsePositiveJob])).toEqual([matchingJob]);
  });

  it("TC-252 orders dashboard highlights by fresh observation and keeps the input immutable", () => {
    const older = { ...demoJobs[0], id: "older-technical", title: "Backend React Developer", location: "Argentina", discoveredAt: "2026-12-01T10:00:00.000Z", postedAt: "2026-12-01T10:00:00.000Z" };
    const fresh = { ...demoJobs[0], id: "fresh-technical", title: "Backend React TypeScript Developer", location: "Argentina", discoveredAt: "2026-12-03T10:00:00.000Z", postedAt: "2026-12-02T10:00:00.000Z" };
    const outOfScope = { ...fresh, id: "outside-region", location: "United States" };
    const noDate = { ...older, id: "no-date-technical", discoveredAt: "not-a-date", postedAt: "not-a-date" };
    const jobs = [older, outOfScope, fresh, noDate];
    expect(getTechnicalHighlights(jobs, 3).map((job) => job.id)).toEqual(["fresh-technical", "older-technical", "no-date-technical"]);
    expect(getTechnicalHighlights(jobs, 0)).toEqual([]);
    expect(jobs).toEqual([older, outOfScope, fresh, noDate]);

    const newerPublication = { ...older, id: "newer-publication", discoveredAt: older.discoveredAt, postedAt: fresh.postedAt };
    expect(getTechnicalHighlights([older, newerPublication], 2).map((job) => job.id)).toEqual(["newer-publication", "older-technical"]);

    const tieA = { ...older, id: "z-same", discoveredAt: fresh.discoveredAt, postedAt: fresh.postedAt };
    const tieB = { ...older, id: "a-same", discoveredAt: fresh.discoveredAt, postedAt: fresh.postedAt };
    expect(getTechnicalHighlights([tieA, tieB], 2).map((job) => job.id)).toEqual(["a-same", "z-same"]);
  });
});
