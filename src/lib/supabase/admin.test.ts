import { afterEach, describe, expect, it, vi } from "vitest";

const job = {
  externalId: "job-1",
  source: "remotive",
  sourceLabel: "Remotive",
  title: "Backend Engineer",
  company: "Example Co",
  location: "Remote",
  workMode: "Remoto" as const,
  salary: null,
  postedAt: "2026-11-09T00:00:00.000Z",
  discoveredAt: "2026-11-09T00:00:00.000Z",
  url: "https://example.com/jobs/job-1",
  description: "Build reliable services",
  tags: ["TypeScript"],
  matchScore: 0,
  isNew: false,
};

function mockClient(results: Array<{ data?: unknown; error?: Error | null }>, existingRows: unknown[] = [], existingError: Error | null = null) {
  const calls: Array<{ table: string; args: unknown[] }> = [];
  const client = {
    from: vi.fn((table: string) => {
      const sourceSelect = {
        in: vi.fn((...args: unknown[]) => {
          calls.push({ table, args });
          return Promise.resolve(results.shift() ?? { data: [], error: null });
        }),
      };
      if (table === "sources") {
        return {
          upsert: vi.fn((...args: unknown[]) => {
            calls.push({ table, args });
            return Promise.resolve(results.shift() ?? { data: [], error: null });
          }),
          select: vi.fn((...args: unknown[]) => {
            calls.push({ table, args });
            return sourceSelect;
          }),
        };
      }
      if (table === "jobs") {
        return {
          select: vi.fn((...args: unknown[]) => {
            calls.push({ table, args });
            return { in: vi.fn((...inArgs: unknown[]) => { calls.push({ table, args: inArgs }); return Promise.resolve({ data: existingRows, error: existingError }); }) };
          }),
          upsert: vi.fn((...args: unknown[]) => {
            calls.push({ table, args });
            return { select: vi.fn((...selectArgs: unknown[]) => { calls.push({ table, args: selectArgs }); return Promise.resolve(results.shift() ?? { data: [], error: null }); }) };
          }),
          update: vi.fn((...args: unknown[]) => {
            calls.push({ table, args });
            const cleanup = { lt: vi.fn((...ltArgs: unknown[]) => { calls.push({ table, args: ltArgs }); return { select: vi.fn((...selectArgs: unknown[]) => { calls.push({ table, args: selectArgs }); return Promise.resolve(results.shift() ?? { data: [], error: null }); }) }; }) };
            const firstEq = { eq: vi.fn((...eqArgs: unknown[]) => { calls.push({ table, args: eqArgs }); return cleanup; }), ...cleanup };
            return { eq: vi.fn((...eqArgs: unknown[]) => { calls.push({ table, args: eqArgs }); return firstEq; }) };
          }),
        };
      }
      return {
        upsert: vi.fn((...args: unknown[]) => {
          calls.push({ table, args });
          return Promise.resolve(results.shift() ?? { data: [], error: null });
        }),
      };
    }),
  };
  vi.doMock("@supabase/supabase-js", () => ({ createClient: vi.fn(() => client) }));
  return { client, calls };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.doUnmock("@supabase/supabase-js");
  vi.resetModules();
});

describe("Supabase admin persistence boundary", () => {
  it("TC-084 skips empty or unconfigured persistence without creating a client", async () => {
    const admin = await import("./admin");
    await expect(admin.persistJobs([])).resolves.toEqual({ insertedOrUpdated: 0, deactivated: 0, canonicalConflicts: 0 });
    expect(admin.hasSupabaseAdminConfig).toBe(false);
  });

  it("TC-085 upserts sources, jobs, and source links with the expected conflicts", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    const { calls } = mockClient([
      { data: null, error: null },
      { data: [{ id: "source-1", slug: "remotive" }], error: null },
      { data: [{ id: "job-1", source: "remotive", external_id: "job-1" }], error: null },
      { data: null, error: null },
    ]);
    const admin = await import("./admin");

    await expect(admin.persistJobs([job])).resolves.toEqual({ insertedOrUpdated: 1, deactivated: 0, canonicalConflicts: 0 });
    expect(calls.map(({ table }) => table)).toEqual(["sources", "sources", "sources", "jobs", "jobs", "jobs", "jobs", "job_sources"]);
    expect(calls[0].args[0]).toEqual([{ slug: "remotive", name: "Remotive", endpoint: "remotive.com/api/remote-jobs" }]);
    expect(calls[0].args[1]).toEqual({ onConflict: "slug" });
    expect(calls[5].args[1]).toEqual({ onConflict: "source,external_id" });
    expect(calls[7].args[1]).toEqual({ onConflict: "job_id,source_id" });
    expect(calls[7].args[0]).toEqual([{ job_id: "job-1", source_id: "source-1", external_id: "job-1", last_seen_at: expect.any(String) }]);
  });

  it("TC-086 propagates a source persistence failure", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    mockClient([{ data: null, error: new Error("sources unavailable") }]);
    const admin = await import("./admin");

    await expect(admin.persistJobs([job])).rejects.toThrow("sources unavailable");
  });

  it("TC-087 reports a source lookup failure or missing source rows", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    mockClient([
      { data: null, error: null },
      { data: null, error: new Error("source lookup unavailable") },
    ]);
    const failedLookup = await import("./admin");
    await expect(failedLookup.persistJobs([job])).rejects.toThrow("source lookup unavailable");

    vi.resetModules();
    vi.doUnmock("@supabase/supabase-js");
    mockClient([
      { data: null, error: null },
      { data: null, error: null },
    ]);
    const missingRows = await import("./admin");
    await expect(missingRows.persistJobs([job])).rejects.toThrow("No se pudieron leer las fuentes creadas");
  });

  it("TC-088 reports a job upsert failure or missing saved jobs", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    mockClient([
      { data: null, error: null },
      { data: [{ id: "source-1", slug: "remotive" }], error: null },
      { data: null, error: new Error("jobs unavailable") },
    ]);
    const failedUpsert = await import("./admin");
    await expect(failedUpsert.persistJobs([job])).rejects.toThrow("jobs unavailable");

    vi.resetModules();
    vi.doUnmock("@supabase/supabase-js");
    mockClient([
      { data: null, error: null },
      { data: [{ id: "source-1", slug: "remotive" }], error: null },
      { data: null, error: null },
    ]);
    const missingJobs = await import("./admin");
    await expect(missingJobs.persistJobs([job])).rejects.toThrow("No se pudieron guardar las ofertas");
  });

  it("TC-089 reports a source-link persistence failure", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    mockClient([
      { data: null, error: null },
      { data: [{ id: "source-1", slug: "remotive" }], error: null },
      { data: [{ id: "job-1", source: "remotive", external_id: "job-1" }], error: null },
      { data: null, error: new Error("links unavailable") },
    ]);
    const admin = await import("./admin");

    await expect(admin.persistJobs([job])).rejects.toThrow("links unavailable");
  });

  it("TC-090 rejects links when a saved job has no matching source", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    const { calls } = mockClient([
      { data: null, error: null },
      { data: [{ id: "source-1", slug: "remotive" }], error: null },
    ]);
    const admin = await import("./admin");

    const orphanedJob = { ...job, source: "other", sourceLabel: "Other" };
    await expect(admin.persistJobs([orphanedJob])).rejects.toThrow("No se encontró la fuente persistida para other");
    expect(calls[0].args[0]).toEqual([{ slug: "other", name: "Other", endpoint: "https://example.com" }]);
    expect(calls.map(({ table }) => table)).not.toContain("jobs");
  });

  it("TC-109 rejects a database response whose saved job source is not mapped", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    mockClient([
      { data: null, error: null },
      { data: [{ id: "source-1", slug: "remotive" }], error: null },
      { data: [{ id: "job-1", source: "other", external_id: "job-1" }], error: null },
    ]);
    const admin = await import("./admin");

    await expect(admin.persistJobs([job])).rejects.toThrow("No se encontró la fuente persistida para other");
  });

  it("TC-094 deduplicates canonical URLs and deactivates stale rows only for complete sources", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    const { calls } = mockClient([
      { data: null, error: null },
      { data: [{ id: "source-1", slug: "remotive" }], error: null },
      { data: [{ id: "job-1", source: "remotive", external_id: "job-1" }], error: null },
      { data: null, error: null },
      { data: [{ id: "stale-1" }, { id: "stale-2" }], error: null },
    ]);
    const admin = await import("./admin");
    const duplicateUrl = { ...job, externalId: "different-id", url: `${job.url}#apply` };

    await expect(admin.persistJobs([job, duplicateUrl], { completeSources: ["remotive"], now: new Date("2026-11-10T12:00:00.000Z") })).resolves.toEqual({ insertedOrUpdated: 1, deactivated: 2, canonicalConflicts: 0 });
    const jobUpsert = calls.find(({ table, args }) => table === "jobs" && args[1] && typeof args[1] === "object" && "onConflict" in (args[1] as Record<string, unknown>));
    expect(jobUpsert?.args[0]).toHaveLength(1);
    expect(calls.map(({ table }) => table)).toContain("jobs");
  });

  it("TC-098 deactivates a completed source even when its response is empty", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    const { calls } = mockClient([{ data: [{ id: "stale-1" }], error: null }]);
    const admin = await import("./admin");

    await expect(admin.persistJobs([], { completeSources: ["remotive"], now: new Date("2026-11-10T12:00:00.000Z") })).resolves.toEqual({ insertedOrUpdated: 0, deactivated: 1, canonicalConflicts: 0 });
    expect(calls.map(({ table }) => table)).toEqual(["jobs", "jobs", "jobs", "jobs", "jobs"]);
  });

  it("TC-100 reports stale-row cleanup failures and accepts an empty cleanup response", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    mockClient([{ data: null, error: new Error("cleanup unavailable") }]);
    const failed = await import("./admin");
    await expect(failed.persistJobs([], { completeSources: ["remotive"] })).rejects.toThrow("cleanup unavailable");

    vi.resetModules();
    vi.doUnmock("@supabase/supabase-js");
    mockClient([{ data: null, error: null }]);
    const noRows = await import("./admin");
    await expect(noRows.persistJobs([], { completeSources: ["remotive"] })).resolves.toEqual({ insertedOrUpdated: 0, deactivated: 0, canonicalConflicts: 0 });
  });

  it("TC-101 skips an existing cross-source canonical URL instead of failing the whole persistence run", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    const { calls } = mockClient([{ data: null, error: null }, { data: [{ id: "source-1", slug: "remotive" }], error: null }], [{ id: "existing-1", source: "other", external_id: "other-1", canonical_url: job.url }]);
    const admin = await import("./admin");

    await expect(admin.persistJobs([job])).resolves.toEqual({ insertedOrUpdated: 0, deactivated: 0, canonicalConflicts: 1 });
    expect(calls.map(({ table }) => table)).not.toContain("job_sources");
  });

  it("TC-103 preserves same-identity updates and reports canonical lookup failures", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
    mockClient([
      { data: null, error: null },
      { data: [{ id: "source-1", slug: "remotive" }], error: null },
      { data: [{ id: "job-1", source: "remotive", external_id: "job-1" }], error: null },
      { data: null, error: null },
    ], [{ id: "existing-1", source: "remotive", external_id: "job-1", canonical_url: job.url }]);
    const sameIdentity = await import("./admin");
    await expect(sameIdentity.persistJobs([job])).resolves.toEqual({ insertedOrUpdated: 1, deactivated: 0, canonicalConflicts: 0 });

    vi.resetModules();
    vi.doUnmock("@supabase/supabase-js");
    mockClient([{ data: null, error: null }, { data: [{ id: "source-1", slug: "remotive" }], error: null }], [{ id: "existing-1", source: "remotive", external_id: "old-job-1", canonical_url: job.url }]);
    const sameSourceConflict = await import("./admin");
    await expect(sameSourceConflict.persistJobs([job])).resolves.toEqual({ insertedOrUpdated: 0, deactivated: 0, canonicalConflicts: 1 });

    vi.resetModules();
    vi.doUnmock("@supabase/supabase-js");
    mockClient([{ data: null, error: null }, { data: [{ id: "source-1", slug: "remotive" }], error: null }], [], new Error("canonical lookup unavailable"));
    const lookupFailure = await import("./admin");
    await expect(lookupFailure.persistJobs([job])).rejects.toThrow("canonical lookup unavailable");

    vi.resetModules();
    vi.doUnmock("@supabase/supabase-js");
    mockClient([{ data: null, error: null }, { data: [{ id: "source-1", slug: "remotive" }], error: null }], null as unknown as unknown[]);
    const missingLookupRows = await import("./admin");
    await expect(missingLookupRows.persistJobs([job])).rejects.toThrow("No se pudieron comprobar las URLs existentes");
  });
});
