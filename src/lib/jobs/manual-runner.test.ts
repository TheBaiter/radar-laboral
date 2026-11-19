import { describe, expect, it, vi } from "vitest";
import { fixtureJobs } from "./fixtures";
import { isManualPersistenceConfigured, runManualCollection, type ManualRunDependencies } from "./manual-runner";
import { parseSearchCriteria } from "./search-contract";

function dependencies(overrides: Partial<ManualRunDependencies> = {}): ManualRunDependencies {
  return {
    configured: true,
    connectors: [{
      id: "remotive",
      sourceId: "remotive",
      transport: "api",
      provider: "native",
      label: "Remotive",
      endpoint: "https://example.com",
      capabilities: [],
      fetchJobs: vi.fn().mockResolvedValue(fixtureJobs.slice(0, 1)),
    }],
    persistJobs: vi.fn().mockResolvedValue({ insertedOrUpdated: 1 }),
    recordSourceRuns: vi.fn().mockResolvedValue(1),
    ...overrides,
  };
}

const criteria = { version: 1 as const, sourceMode: "selected-sources" as const, sources: ["remotive" as const], methods: ["api" as const] };

describe("runner manual server-local", () => {
  it("TC-123 requires explicit Supabase mode and admin configuration", () => {
    expect(isManualPersistenceConfigured(true, "supabase")).toBe(true);
    expect(isManualPersistenceConfigured(false, "supabase")).toBe(false);
    expect(isManualPersistenceConfigured(true, "demo")).toBe(false);
  });

  it("TC-124 refuses to collect when Supabase is unavailable", async () => {
    const deps = dependencies({ configured: false });
    const connector = deps.connectors?.[0];
    const outcome = await runManualCollection(criteria, deps);
    expect(outcome).toMatchObject({ kind: "persistence-unavailable", origin: "fallback" });
    expect(connector?.fetchJobs).not.toHaveBeenCalled();
  });

  it("TC-125 blocks unsupported criteria before persistence", async () => {
    const persistJobs = vi.fn();
    const connector = dependencies().connectors?.[0];
    const outcome = await runManualCollection({ ...criteria, workModes: ["Presencial"] }, dependencies({
      persistJobs,
      connectors: [{ ...connector!, filterSupport: { workModes: () => "partial" as const } }],
    }));
    expect(outcome.kind).toBe("blocked");
    expect(persistJobs).not.toHaveBeenCalled();
    expect(connector?.fetchJobs).not.toHaveBeenCalled();
  });

  it("TC-126 persists results and run receipts only after a completed collection", async () => {
    const persistJobs = vi.fn().mockResolvedValue({ insertedOrUpdated: 1 });
    const recordSourceRuns = vi.fn().mockResolvedValue(1);
    const outcome = await runManualCollection(criteria, dependencies({ persistJobs, recordSourceRuns }));
    expect(outcome).toMatchObject({ kind: "completed", origin: "supabase", persistedCount: 1, recordedRuns: 1 });
    expect(persistJobs).toHaveBeenCalledWith(expect.any(Array));
    expect(recordSourceRuns).toHaveBeenCalledWith(expect.any(Array), expect.any(Object), expect.any(String), expect.objectContaining({ version: 1 }), expect.objectContaining({ state: "ready" }), expect.objectContaining({ insertedOrUpdated: 1 }));
  });

  it("TC-127 refuses a duplicate criteria key while the first run is active", async () => {
    let release: (() => void) | undefined;
    const gate = new Promise<void>((resolve) => { release = resolve; });
    const connector = {
      ...dependencies().connectors![0],
      fetchJobs: vi.fn().mockImplementation(async () => { await gate; return []; }),
    };
    const deps = dependencies({ connectors: [connector] });
    const firstRun = runManualCollection(criteria, deps);
    const duplicate = await runManualCollection(criteria, deps);
    expect(duplicate).toMatchObject({ kind: "duplicate", origin: "supabase" });
    release?.();
    await expect(firstRun).resolves.toMatchObject({ kind: "completed" });
  });

  it("TC-128 treats equivalent list ordering as the same active run", async () => {
    let release: (() => void) | undefined;
    const gate = new Promise<void>((resolve) => { release = resolve; });
    const remotive = {
      ...dependencies().connectors![0],
      fetchJobs: vi.fn().mockImplementation(async () => { await gate; return []; }),
    };
    const jobicy = { ...remotive, id: "jobicy", sourceId: "jobicy" as const, fetchJobs: vi.fn().mockResolvedValue([]) };
    const deps = dependencies({ connectors: [remotive, jobicy] });
    const firstRun = runManualCollection({ ...criteria, sources: ["remotive", "jobicy"] }, deps);
    const duplicate = await runManualCollection({ ...criteria, sources: ["jobicy", "remotive"] }, deps);
    expect(duplicate).toMatchObject({ kind: "duplicate" });
    release?.();
    await expect(firstRun).resolves.toMatchObject({ kind: "completed" });
  });

  it("TC-129 rejects invalid criteria before the persistence boundary", async () => {
    const persistJobs = vi.fn();
    await expect(runManualCollection({ version: 1, sourceMode: "selected-sources" }, dependencies({ persistJobs }))).rejects.toThrow("selected-sources requiere");
    expect(persistJobs).not.toHaveBeenCalled();
  });

  it("TC-130 treats demo mode as unavailable without an injected persistence override", async () => {
    const outcome = await runManualCollection(parseSearchCriteria(criteria), { environment: { RADAR_DATA_MODE: "demo" } });
    expect(outcome).toMatchObject({ kind: "persistence-unavailable", origin: "fallback" });
  });

  it("TC-131 uses the catalog persistence owners when test dependencies do not override them", async () => {
    const configuredDependencies = dependencies();
    const outcome = await runManualCollection(criteria, { configured: true, connectors: configuredDependencies.connectors });
    expect(outcome).toMatchObject({ kind: "completed", persistedCount: 0, recordedRuns: 0 });
  });
});
