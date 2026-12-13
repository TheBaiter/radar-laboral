import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import { fixtureJobs } from "./fixtures";
import { listSavedJobIds, persistJobs, readLocalCatalog, writeSavedJob } from "./local-store";

const testFile = resolve(process.cwd(), "data", "local", "local-store.test.json");

beforeEach(async () => {
  vi.stubEnv("RADAR_LOCAL_DATA_FILE", "data/local/local-store.test.json");
  await rm(testFile, { force: true });
});

afterEach(async () => {
  await rm(testFile, { force: true });
  vi.unstubAllEnvs();
});

describe("local catalog store", () => {
  it("TC-211 persists jobs, deduplicates canonical URLs, and keeps source provenance", async () => {
    const first = { ...fixtureJobs[0], id: "remotive:one", externalId: "one", source: "remotive", url: "https://example.com/jobs/one?utm_source=test" };
    const second = { ...first, id: "jobicy:two", externalId: "two", source: "jobicy", sourceLabel: "Jobicy", url: "https://example.com/jobs/one" };
    const updated = { ...first, title: "Updated backend role" };

    expect((await persistJobs([first, second])).insertedOrUpdated).toBe(2);
    expect((await persistJobs([updated])).bySource.remotive).toEqual({ inserted: 0, updated: 1 });
    const state = await readLocalCatalog();
    expect(state?.jobs).toHaveLength(1);
    expect(state?.jobs[0].title).toBe("Updated backend role");
    expect(state?.sourceLinks).toHaveLength(2);
  });

  it("TC-212 preserves local saved markers", async () => {
    const job = fixtureJobs[0];
    await persistJobs([job]);
    expect(await writeSavedJob(job.id, true)).toBe(true);
    expect(await listSavedJobIds()).toEqual([job.id]);
    expect(await writeSavedJob(job.id, false)).toBe(true);
    expect(await listSavedJobIds()).toEqual([]);
    expect(await writeSavedJob("missing", true)).toBe(false);
  });

  it("preserves known publication and salary on a minimal legacy repeat", async () => {
    const first = { ...fixtureJobs[0], postedAt: "2026-11-01T00:00:00.000Z", salary: "1000 USD" };
    await persistJobs([first]);
    await persistJobs([{ ...first, postedAt: "1970-01-01T00:00:00.000Z", salary: null }]);
    expect((await readLocalCatalog())?.jobs[0]).toMatchObject({ postedAt: first.postedAt, salary: first.salary });
  });

  it("TC-219 rejects conflicting source and URL identities", async () => {
    const first = { ...fixtureJobs[0], id: "remotive:one", externalId: "one", source: "remotive", url: "https://example.com/jobs/one" };
    const second = { ...fixtureJobs[0], id: "jobicy:two", externalId: "two", source: "jobicy", sourceLabel: "Jobicy", url: "https://example.com/jobs/two" };
    await persistJobs([first, second]);

    await expect(persistJobs([{ ...first, externalId: "one", url: second.url }])).rejects.toThrow("Identidades en conflicto");
    expect((await readLocalCatalog())?.jobs.map((item) => item.id)).toEqual([first.id, second.id]);
  });
});
