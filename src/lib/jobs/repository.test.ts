import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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
  is_new: true,
};

function mockClient(result: { data: unknown[] | null; error: Error | null }) {
  const query = {
    select: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue(result),
    range: vi.fn().mockResolvedValue(result),
  };
  const client = { from: vi.fn().mockReturnValue(query) };
  vi.doMock("@supabase/supabase-js", () => ({ createClient: vi.fn(() => client) }));
  return client;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.doUnmock("@supabase/supabase-js");
  vi.doUnmock("./local-store");
  vi.resetModules();
});

beforeEach(() => {
  vi.stubEnv("RADAR_LOCAL_DATA_FILE", "data/local/repository.test-missing.json");
});

describe("job repository boundary", () => {
  it("TC-223 lets explicit demo mode override the local catalog", async () => {
    vi.stubEnv("RADAR_DATA_MODE", "demo");
    const repository = await import("./repository");
    await expect(repository.getJobsWithOrigin()).resolves.toMatchObject({ origin: "demo" });
    await expect(repository.getSourceRuns()).resolves.toEqual({ runs: [], origin: "demo" });
    expect(repository.getDataOrigin()).toBe("demo");
  });

  it("TC-061 uses the local demo projection when Supabase is not configured", async () => {
    const repository = await import("./repository");
    expect((await repository.getJobsWithOrigin()).origin).toBe("demo");
    expect((await repository.getSourceRuns()).origin).toBe("demo");
    expect(repository.getDataOrigin()).toBe("demo");
  });

  it("TC-214 exposes a fallback when the local catalog file is malformed", async () => {
    vi.doMock("./local-store", () => ({
      readLocalCatalog: vi.fn().mockRejectedValue(new Error("malformed local catalog")),
      localCatalogExists: vi.fn().mockReturnValue(true),
    }));
    const repository = await import("./repository");
    await expect(repository.getJobsWithOrigin()).resolves.toMatchObject({ origin: "fallback" });
    await expect(repository.getSourceRuns()).resolves.toMatchObject({ origin: "fallback", runs: [] });
  });

  it("TC-215 keeps the labeled demo projection when the local file is absent", async () => {
    vi.doMock("./local-store", () => ({
      readLocalCatalog: vi.fn().mockResolvedValue(null),
      localCatalogExists: vi.fn().mockReturnValue(false),
    }));
    const repository = await import("./repository");
    await expect(repository.getJobsWithOrigin()).resolves.toMatchObject({ origin: "demo" });
    await expect(repository.getSourceRuns()).resolves.toEqual({ runs: [], origin: "demo" });
    expect(repository.getDataOrigin()).toBe("demo");
  });

  it("TC-216 reads the local file-backed projection and run history", async () => {
    const localJob = {
      id: "remotive:local-1", externalId: "local-1", source: "remotive", sourceLabel: "Remotive",
      title: "Local backend role", company: "Example Co", location: "Remote", workMode: "Remoto",
      salary: null, postedAt: "2026-11-20T00:00:00.000Z", discoveredAt: new Date().toISOString(),
      url: "https://example.com/jobs/local-1", description: "", tags: [], isNew: true, isFixture: false,
    };
    vi.doMock("./local-store", () => ({
      readLocalCatalog: vi.fn().mockResolvedValue({
        version: 1, updatedAt: "2026-11-20T00:00:00.000Z", jobs: [localJob], sourceLinks: [], sourceRuns: [],
        savedJobIds: [], selections: [], externalStatuses: [],
      }),
      localCatalogExists: vi.fn().mockReturnValue(true),
    }));
    const repository = await import("./repository");
    await expect(repository.getJobsWithOrigin()).resolves.toMatchObject({ origin: "local", jobs: [localJob] });
    await expect(repository.getJobsWithOrigin({ includeArchived: true })).resolves.toMatchObject({ origin: "local", jobs: [localJob] });
    await expect(repository.getSourceRuns()).resolves.toEqual({ runs: [], origin: "local" });
    expect(repository.getDataOrigin()).toBe("local");
  });

  it("hides historical local rows from the default catalog but preserves explicit access", async () => {
    const oldJob = { id: "old", discoveredAt: "1970-01-01T00:00:00.000Z" };
    vi.doMock("./local-store", () => ({ readLocalCatalog: vi.fn().mockResolvedValue({ jobs: [oldJob] }), localCatalogExists: vi.fn().mockReturnValue(true) }));
    const repository = await import("./repository");
    await expect(repository.getJobsWithOrigin()).resolves.toEqual({ origin: "local", jobs: [] });
    await expect(repository.getJobById("old")).resolves.toEqual(oldJob);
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
    expect(result.jobs[0]).toMatchObject({ id: "supabase-1", sourceLabel: "Remotive" });
    expect(result.jobs[2]).toMatchObject({ id: "supabase-2", source: "unknown", sourceLabel: "Fuente", title: "Sin título", workMode: "No informado", tags: [], isNew: false });
    expect(client.from).toHaveBeenCalledWith("jobs");
    expect(repository.getDataOrigin()).toBe("supabase");
    await expect(repository.getJobById("supabase-1")).resolves.toMatchObject({ title: "Backend Engineer" });
  });

  it("TC-208 does not misrepresent discovery time as a known publication date", async () => {
    vi.stubEnv("RADAR_DATA_MODE", "supabase");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    mockClient({ data: [{ ...validRow, source: "manual-review", published_at: null, discovered_at: "2026-11-19T17:30:00.000Z" }], error: null });
    const repository = await import("./repository");
    const result = await repository.getJobsWithOrigin();
    expect(result.origin).toBe("supabase");
    expect(result.jobs[0].postedAt).toBe("1970-01-01T00:00:00.000Z");
    expect(result.jobs[0].discoveredAt).toBe("2026-11-19T17:30:00.000Z");
  });

  it("TC-091 paginates the Supabase projection instead of silently limiting it", async () => {
    vi.stubEnv("RADAR_DATA_MODE", "supabase");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    const firstPage = Array.from({ length: 100 }, (_, index) => ({ ...validRow, id: `page-${index}`, canonical_url: `https://example.com/jobs/page-${index}` }));
    const secondPage = [{ ...validRow, id: "page-100", canonical_url: "https://example.com/jobs/page-100" }];
    const query = {
      select: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      range: vi.fn().mockImplementation((from: number) => Promise.resolve({ data: from === 0 ? firstPage : secondPage, error: null })),
    };
    const client = { from: vi.fn().mockReturnValue(query) };
    vi.doMock("@supabase/supabase-js", () => ({ createClient: vi.fn(() => client) }));
    const repository = await import("./repository");

    const result = await repository.getJobsWithOrigin();

    expect(result.jobs).toHaveLength(101);
    expect(query.range).toHaveBeenCalledWith(0, 99);
    expect(query.range).toHaveBeenCalledWith(100, 199);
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

  it("TC-092 maps manual source runs and their saved technical query", async () => {
    vi.stubEnv("RADAR_DATA_MODE", "supabase");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    const query = {
      select: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      range: vi.fn().mockResolvedValue({ data: [{ id: "run-1", status: "completed", started_at: "2026-11-10T00:00:00.000Z", finished_at: "2026-11-10T00:01:00.000Z", fetched_count: 3, inserted_count: 2, updated_count: 1, error_count: 0, error_message: null, criteria: { query: "Backend" }, sources: { slug: "remotive", name: "Remotive" } }, { id: "bad-run", status: "unknown" }, { id: "run-2", status: "failed", started_at: null, finished_at: null, fetched_count: null, inserted_count: null, updated_count: null, error_count: null, error_message: "provider error", criteria: null }], error: null }),
    };
    const client = { from: vi.fn().mockReturnValue(query) };
    vi.doMock("@supabase/supabase-js", () => ({ createClient: vi.fn(() => client) }));
    const repository = await import("./repository");

    const result = await repository.getSourceRuns();
    expect(result.origin).toBe("supabase");
    expect(result.runs).toEqual(expect.arrayContaining([expect.objectContaining({ source: "remotive", fetchedCount: 3, criteria: { query: "Backend" } }), expect.objectContaining({ source: "unknown", status: "failed", errorCount: 0, criteria: {} })]));
  });

  it("TC-100 paginates source run history", async () => {
    vi.stubEnv("RADAR_DATA_MODE", "supabase");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    const firstPage = Array.from({ length: 100 }, (_, index) => ({ id: `run-${index}`, status: "completed", sources: { slug: "remotive", name: "Remotive" } }));
    const query = {
      select: vi.fn().mockReturnThis(), order: vi.fn().mockReturnThis(),
      range: vi.fn().mockImplementation((from: number) => Promise.resolve({ data: from === 0 ? firstPage : [{ id: "run-100", status: "completed", sources: { slug: "remotive", name: "Remotive" } }], error: null })),
    };
    const client = { from: vi.fn().mockReturnValue(query) };
    vi.doMock("@supabase/supabase-js", () => ({ createClient: vi.fn(() => client) }));
    const repository = await import("./repository");

    await expect(repository.getSourceRuns()).resolves.toMatchObject({ origin: "supabase" });
    expect(query.range).toHaveBeenCalledWith(100, 199);
  });

  it("TC-099 falls back when the configured Supabase client cannot be created", async () => {
    vi.stubEnv("RADAR_DATA_MODE", "supabase");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    vi.doMock("@supabase/supabase-js", () => ({ createClient: vi.fn(() => null) }));
    const repository = await import("./repository");

    await expect(repository.getJobsWithOrigin()).resolves.toMatchObject({ origin: "fallback" });
    await expect(repository.getSourceRuns()).resolves.toMatchObject({ origin: "fallback", runs: [] });
  });

  it("TC-093 exposes a fallback when the source-run query fails", async () => {
    vi.stubEnv("RADAR_DATA_MODE", "supabase");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    const query = { select: vi.fn().mockReturnThis(), order: vi.fn().mockReturnThis(), range: vi.fn().mockResolvedValue({ data: null, error: new Error("source runs unavailable") }) };
    const client = { from: vi.fn().mockReturnValue(query) };
    vi.doMock("@supabase/supabase-js", () => ({ createClient: vi.fn(() => client) }));
    const repository = await import("./repository");

    await expect(repository.getSourceRuns()).resolves.toEqual({ runs: [], origin: "fallback" });
  });
});
