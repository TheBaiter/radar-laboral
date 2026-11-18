import { describe, expect, it } from "vitest";
import { vi } from "vitest";
import { buildCollectionPlan, executeCollection } from "./collection-service";

describe("servicio de recopilacion compartido", () => {
  it("TC-106 selects one enabled source without changing the connector algorithm", () => {
    const plan = buildCollectionPlan({ version: 1, sourceMode: "selected-sources", sources: ["remotive"], methods: ["api"], limit: 10 });
    expect(plan.connectors.map((connector) => connector.id)).toEqual(["remotive"]);
    expect(plan.skippedSources).toEqual([]);
    expect(plan.criteria.limit).toBe(10);
    expect(plan.state).toBe("ready");
  });

  it("TC-107 reports unavailable LinkedIn and unimplemented mechanisms", () => {
    const linkedin = buildCollectionPlan({ version: 1, sourceMode: "selected-sources", sources: ["linkedin"], methods: ["api"] });
    expect(linkedin.connectors).toEqual([]);
    expect(linkedin.skippedSources).toEqual([{ source: "linkedin", reason: "unavailable" }]);

    const apify = buildCollectionPlan({ version: 1, sourceMode: "all-enabled", methods: ["apify"] });
    expect(apify.connectors).toEqual([]);
    expect(apify.unavailableMethods).toEqual(["apify"]);
    expect(apify.skippedSources).toHaveLength(5);
    expect(apify.state).toBe("blocked");

    const partial = buildCollectionPlan({ version: 1, sourceMode: "selected-sources", sources: ["remotive", "linkedin"], methods: ["api", "apify"] });
    expect(partial.state).toBe("partial");
    expect(partial.connectors.map((connector) => connector.id)).toEqual(["remotive"]);
  });

  it("TC-108 keeps unsupported filters visible and runs no providers when none are selected", async () => {
    const execution = await executeCollection({
      version: 1,
      sourceMode: "selected-sources",
      sources: ["remotive"],
      methods: ["authorized-scraping"],
      locations: ["Argentina"],
      workModes: ["Remoto"],
    });
    expect(execution.result).toMatchObject({ jobs: [], received: 0, valid: 0, invalid: 0, duplicates: 0, failures: [] });
    expect(execution.unsupportedFilters).toEqual(["locations", "workModes"]);
    expect(execution.skippedSources).toEqual([{ source: "remotive", reason: "method_not_available" }]);
    expect(execution.state).toBe("blocked");
  });

  it("TC-110 passes every technical filter through the shared execution context", async () => {
    const connector = {
      id: "test",
      sourceId: "remotive" as const,
      transport: "api" as const,
      provider: "native" as const,
      label: "Test",
      endpoint: "https://example.com",
      capabilities: [],
      fetchJobs: vi.fn().mockResolvedValue([]),
    };
    const execution = await executeCollection({ version: 1, query: "Backend", keywords: [".NET"], locations: ["Argentina"], workModes: ["Remoto"], sourceMode: "selected-sources", sources: ["remotive"], methods: ["api"] }, { connectors: [connector], timeoutMs: 1000 });
    expect(execution.unsupportedFilters).toEqual(["keywords", "locations", "workModes"]);
    expect(connector.fetchJobs).toHaveBeenCalledWith({ limit: 25, keywords: [".NET"], locations: ["Argentina"], workModes: ["Remoto"], query: "Backend", signal: expect.any(AbortSignal) });
  });

  it("TC-113 supports a connector fixture without explicit source metadata", () => {
    const connector = { id: "remotive", transport: "api" as const, provider: "native" as const, label: "Remotive", endpoint: "https://example.com", capabilities: [], fetchJobs: vi.fn().mockResolvedValue([]) };
    const plan = buildCollectionPlan({ version: 1, sourceMode: "selected-sources", sources: ["remotive"], methods: ["api"] }, { connectors: [connector] });
    expect(plan.connectors).toEqual([connector]);
    expect(plan.state).toBe("ready");
  });

  it("TC-117 does not execute an injected connector for an unavailable source", () => {
    const connector = { id: "linkedin", sourceId: "linkedin" as const, transport: "api" as const, provider: "native" as const, label: "LinkedIn", endpoint: "https://example.com", capabilities: [], fetchJobs: vi.fn().mockResolvedValue([]) };
    const plan = buildCollectionPlan({ version: 1, sourceMode: "all-enabled", methods: ["api"] }, { connectors: [connector] });
    expect(plan.connectors).toEqual([]);
    expect(plan.skippedSources).toHaveLength(5);
    expect(plan.state).toBe("blocked");
    expect(connector.fetchJobs).not.toHaveBeenCalled();
  });
});
