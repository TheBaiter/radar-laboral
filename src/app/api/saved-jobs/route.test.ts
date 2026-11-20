import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import { persistJobs } from "@/lib/jobs/local-store";
import { fixtureJobs } from "@/lib/jobs/fixtures";

const testFile = resolve(process.cwd(), "data", "local", "saved-jobs-api.test.json");

beforeEach(async () => {
  vi.stubEnv("RADAR_LOCAL_DATA_FILE", "data/local/saved-jobs-api.test.json");
  await rm(testFile, { force: true });
});

afterEach(async () => {
  await rm(testFile, { force: true });
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("saved jobs API boundary", () => {
  it("TC-103 reports an empty local projection before the first write", async () => {
    const route = await import("./route");
    const response = await route.GET();
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ configured: true, origin: "local", ids: [] });
  });

  it("TC-104 writes a saved offer to the local catalog file", async () => {
    const route = await import("./route");
    const job = { ...fixtureJobs[0], id: "remotive:job-1", externalId: "job-1", source: "remotive" };
    await persistJobs([job]);
    const response = await route.PUT(new Request("http://localhost/api/saved-jobs", { method: "PUT", body: JSON.stringify({ jobId: job.id, saved: true }) }));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ configured: true, origin: "local", jobId: job.id, saved: true });
  });

  it("TC-222 refuses to create a saved marker for a missing local offer", async () => {
    const route = await import("./route");
    const response = await route.PUT(new Request("http://localhost/api/saved-jobs", { method: "PUT", body: JSON.stringify({ jobId: "remotive:missing", saved: true }) }));
    expect(response.status).toBe(404);
  });
});
