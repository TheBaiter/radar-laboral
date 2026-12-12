import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { demoJobs } from "./demo";
import { getJobById, getJobsWithOrigin, getSourceRuns } from "./repository";
import { catalogEntry } from "./catalog-lifecycle";
import { filterJobs } from "./query";
import { GET as health } from "../../app/api/health/route";
import { GET as jobsApi } from "../../app/api/jobs/route";

const read = vi.hoisted(() => vi.fn());
vi.mock("./local-store", () => ({ readLocalCatalog: read }));
beforeEach(() => vi.stubEnv("RADAR_DATA_MODE", "local"));
afterEach(() => { vi.unstubAllEnvs(); read.mockReset(); });

describe("offline repository", () => {
  it("only explicit demo returns fixtures", async () => {
    vi.stubEnv("RADAR_DATA_MODE", "demo");
    expect((await getJobsWithOrigin()).jobs).toEqual(demoJobs);
    expect((await getJobsWithOrigin({ archiveOnly: true })).jobs).toEqual([]);
    expect(read).not.toHaveBeenCalled();
  });

  it("ignores legacy remote mode and leaves a missing catalog empty", async () => {
    vi.stubEnv("RADAR_DATA_MODE", "supabase");
    read.mockResolvedValue(null);
    expect(await getJobsWithOrigin()).toEqual({ origin: "local", jobs: [] });
    expect(await getSourceRuns()).toEqual({ origin: "local", runs: [] });
  });

  it("reports unreadable data without substituting examples", async () => {
    read.mockRejectedValue(new Error("corrupt"));
    expect(await getJobsWithOrigin()).toEqual({ origin: "fallback", jobs: [] });
    expect(await getSourceRuns()).toEqual({ origin: "fallback", runs: [] });
    expect((await health()).status).toBe(503);
    expect((await jobsApi(new Request("http://localhost/api/jobs"))).status).toBe(503);
  });

  it("shows all three new occupations and retains closed records and run order", async () => {
    const now = new Date().toISOString();
    const lifecycle = { firstSavedAt: now, lastVerifiedAt: now, expiresAt: null, closedAt: null };
    const jobs = ["Administración", "Ventas", "Producción"].map(title => ({
      ...demoJobs[0], id: title, title, location: "Italia", isNew: false, isFixture: false, lifecycle,
    }));
    const closed = { ...jobs[0], id: "closed", lifecycle: { ...lifecycle, closedAt: now } };
    read.mockResolvedValue({ jobs: [...jobs, closed], sourceRuns: [1, 2] });
    const active = await getJobsWithOrigin();
    expect(filterJobs(active.jobs, { isNew: true })).toHaveLength(3);
    expect(active.jobs).toHaveLength(3);
    expect((await getJobsWithOrigin({ archiveOnly: true })).jobs).toEqual([await getJobById("closed")]);
    expect(await getJobById("closed")).toMatchObject({ catalogStatus: "closed", isNew: false });
    expect((await getSourceRuns()).runs).toEqual([2, 1]);
  });

  it("never renews the seven-day badge on refresh or missing first-save time", () => {
    const now = new Date("2026-12-08T00:00:00Z");
    for (const firstSavedAt of [null, "2026-12-01T00:00:00Z", "2026-12-09T00:00:00Z"]) {
      const lifecycle = { firstSavedAt, lastVerifiedAt: now.toISOString(), expiresAt: null, closedAt: null };
      expect(catalogEntry({ ...demoJobs[0], lifecycle, isNew: true }, now).isNew).toBe(false);
    }
  });
});
