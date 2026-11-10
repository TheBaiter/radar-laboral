import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("saved jobs API boundary", () => {
  it("TC-103 reports an empty local projection when Supabase is not configured", async () => {
    const route = await import("./route");
    const response = await route.GET();
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ configured: false, ids: [] });
  });

  it("TC-104 refuses remote writes without server-side persistence", async () => {
    const route = await import("./route");
    const response = await route.PUT(new Request("http://localhost/api/saved-jobs", { method: "PUT", body: JSON.stringify({ jobId: "job-1", saved: true }) }));
    expect(response.status).toBe(503);
  });
});
