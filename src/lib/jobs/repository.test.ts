import { afterEach, describe, expect, it, vi } from "vitest";

const validRow = {
  id: "supabase-1",
  external_id: "remote-1",
  source: "remotive",
  source_label: "Remotive",
  title: "Backend Engineer",
  company_name: "Example Co",
  location_text: "Remote",
  work_mode: "Remoto",
  salary_text: null,
  published_at: "2026-11-09T00:00:00.000Z",
  discovered_at: "2026-11-09T00:00:00.000Z",
  canonical_url: "https://example.com/jobs/remote-1",
  description_text: "Build reliable services",
  tags: ["TypeScript"],
  match_score: 88,
  is_new: true,
};

function mockClient(result: { data: unknown[] | null; error: Error | null }) {
  const query = {
    select: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue(result),
  };
  const client = { from: vi.fn().mockReturnValue(query) };
  vi.doMock("@supabase/supabase-js", () => ({ createClient: vi.fn(() => client) }));
  return client;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.doUnmock("@supabase/supabase-js");
  vi.resetModules();
});

describe("job repository boundary", () => {
  it("TC-061 uses the local demo projection when Supabase is not configured", async () => {
    const repository = await import("./repository");
    expect((await repository.getJobsWithOrigin()).origin).toBe("demo");
    expect(repository.getDataOrigin()).toBe("demo");
  });

  it("TC-062 maps valid rows and discards rows that fail the job contract", async () => {
    vi.stubEnv("RADAR_DATA_MODE", "supabase");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    const sparseRow = {
      id: "supabase-2",
      canonical_url: undefined,
      original_url: "https://example.com/jobs/remote-2",
      discovered_at: undefined,
    };
    const client = mockClient({ data: [validRow, { ...validRow, id: "salary-1", salary_text: "USD 90" }, sparseRow, { ...validRow, id: undefined, canonical_url: "https://example.com/invalid" }, { ...validRow, id: "bad-url", canonical_url: "not-a-url" }, { ...validRow, id: "missing-url", canonical_url: undefined, original_url: undefined }], error: null });
    const repository = await import("./repository");

    const result = await repository.getJobsWithOrigin();

    expect(result.origin).toBe("supabase");
    expect(result.jobs).toHaveLength(3);
    expect(result.jobs[0]).toMatchObject({ id: "supabase-1", sourceLabel: "Remotive", matchScore: 88 });
    expect(result.jobs[2]).toMatchObject({ id: "supabase-2", source: "unknown", sourceLabel: "Fuente", title: "Sin título", workMode: "No informado", tags: [], matchScore: 0, isNew: false });
    expect(client.from).toHaveBeenCalledWith("jobs");
    expect(repository.getDataOrigin()).toBe("supabase");
    await expect(repository.getJobById("supabase-1")).resolves.toMatchObject({ title: "Backend Engineer" });
  });

  it("TC-063 returns a visible fallback when the persistence query fails", async () => {
    vi.stubEnv("RADAR_DATA_MODE", "supabase");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    mockClient({ data: null, error: new Error("database unavailable") });
    const repository = await import("./repository");

    const result = await repository.getJobsWithOrigin();

    expect(result.origin).toBe("fallback");
    expect(result.jobs.length).toBeGreaterThan(0);
  });
});
