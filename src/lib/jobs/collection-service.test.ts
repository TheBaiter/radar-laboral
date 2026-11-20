import { describe, expect, it } from "vitest";
import { vi } from "vitest";
import { buildCollectionPlan, executeCollection, executeParsedCollection } from "./collection-service";
import { parseSearchCriteria } from "./search-contract";

describe("servicio de recopilacion compartido", () => {
  it("TC-178 selects an ATS board only when explicitly configured", () => {
    const config = { version: 1, sourceMode: "selected-sources", sources: ["ashby"], providerOptions: { atsBoards: [{ source: "ashby", board: "company" }] } };
    const plan = buildCollectionPlan(config);
    expect(plan.state).toBe("ready");
    expect(plan.connectors.map((connector) => connector.id)).toEqual(["ashby:global:company"]);
    const blocked = buildCollectionPlan({ version: 1, sourceMode: "selected-sources", sources: ["ashby"] });
    expect(blocked.state).toBe("blocked");
    expect(blocked.skippedSources).toEqual([{ source: "ashby", reason: "requires_configuration" }]);
  });

  it("TC-179 all-enabled keeps five providers unless a board is supplied", () => {
    const standard = buildCollectionPlan({ version: 1 });
    expect(standard.connectors).toHaveLength(5);
    const extended = buildCollectionPlan({ version: 1, providerOptions: { atsBoards: [{ source: "lever", board: "example", region: "eu" }] } });
    expect(extended.connectors.map((connector) => connector.id)).toContain("lever:eu:example");
  });

  it("TC-210 executes already parsed all-enabled criteria without reintroducing default sources", async () => {
    const criteria = parseSearchCriteria({ version: 1 });
    const execution = await executeParsedCollection(criteria, { connectors: [] });
    expect(execution.state).toBe("blocked");
    expect(execution.criteria.sources).toEqual(["remotive", "jobicy", "remoteok", "himalayas", "getonbrd"]);
  });

  it("TC-106 selects one enabled source without changing the connector algorithm", () => {
    const plan = buildCollectionPlan({ version: 1, sourceMode: "selected-sources", sources: ["remotive"], methods: ["api"], limit: 10 });
    expect(plan.connectors.map((connector) => connector.id)).toEqual(["remotive"]);
    expect(plan.skippedSources).toEqual([]);
    expect(plan.criteria.limit).toBe(10);
    expect(plan.state).toBe("ready");
  });

  it("TC-233 selects local official pages only with the authorized HTML method", () => {
    const plan = buildCollectionPlan({
      version: 1,
      sourceMode: "selected-sources",
      sources: ["local-web"],
      methods: ["authorized-scraping"],
      keywords: ["backend"],
      locations: ["Cruz del Eje"],
      workModes: ["No informado"],
      providerOptions: { localEmployerIds: ["mutual-22-de-septiembre"] },
    });
    expect(plan.state).toBe("ready");
    expect(plan.connectors.map((connector) => connector.id)).toEqual(["local-web:mutual-22-de-septiembre"]);
    const blocked = buildCollectionPlan({ version: 1, sourceMode: "selected-sources", sources: ["local-web"], methods: ["api"] });
    expect(blocked.state).toBe("blocked");
    expect(blocked.skippedSources).toEqual([{ source: "local-web", reason: "method_not_available" }]);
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
      filterSupport: {
        keywords: () => "exact" as const,
        locations: () => "exact" as const,
        workModes: () => "exact" as const,
      },
      fetchJobs: vi.fn().mockResolvedValue([]),
    };
    const execution = await executeCollection({ version: 1, query: "Backend", keywords: [".NET"], locations: ["Argentina"], workModes: ["Remoto"], sourceMode: "selected-sources", sources: ["remotive"], methods: ["api"] }, { connectors: [connector], timeoutMs: 1000 });
    expect(execution.unsupportedFilters).toEqual([]);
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

  it("TC-118 blocks a connector when a requested filter has no validated implementation", async () => {
    const fetchJobs = vi.fn().mockResolvedValue([]);
    const connector = {
      id: "remotive",
      sourceId: "remotive" as const,
      transport: "api" as const,
      provider: "native" as const,
      label: "Remotive",
      endpoint: "https://example.com",
      capabilities: [],
      filterSupport: { workModes: (values: readonly string[]) => values.every((value) => value === "Remoto") ? "exact" : "partial" },
      fetchJobs,
    };
    const execution = await executeCollection({ version: 1, sourceMode: "selected-sources", sources: ["remotive"], methods: ["api"], workModes: ["Presencial"] }, { connectors: [connector] });
    expect(execution.state).toBe("blocked");
    expect(execution.unsupportedFilters).toEqual(["workModes"]);
    expect(execution.result.jobs).toEqual([]);
    expect(fetchJobs).not.toHaveBeenCalled();
  });

  it("TC-121 rejects incomplete selected-source input before inspecting connectors", () => {
    const fetchJobs = vi.fn();
    expect(() => buildCollectionPlan({ version: 1, sourceMode: "selected-sources" }, {
      connectors: [{ id: "remotive", sourceId: "remotive", transport: "api", provider: "native", label: "Remotive", endpoint: "https://example.com", capabilities: [], fetchJobs }],
    })).toThrow("selected-sources requiere");
    expect(fetchJobs).not.toHaveBeenCalled();
  });

  it("TC-119 exposes validated provider filters instead of treating every source as equivalent", () => {
    const jobicy = buildCollectionPlan({
      version: 1,
      sourceMode: "selected-sources",
      sources: ["jobicy"],
      methods: ["api"],
      keywords: ["backend"],
      locations: ["Argentina"],
      workModes: ["Remoto"],
    });
    expect(jobicy.state).toBe("blocked");
    expect(jobicy.unsupportedFilters).toEqual(["keywords", "locations"]);
    const remoteOnly = buildCollectionPlan({ version: 1, sourceMode: "selected-sources", sources: ["jobicy"], methods: ["api"], workModes: ["Remoto"] });
    expect(remoteOnly.state).toBe("ready");
    const jobicyOnsite = buildCollectionPlan({ version: 1, sourceMode: "selected-sources", sources: ["jobicy"], methods: ["api"], workModes: ["Presencial"] });
    expect(jobicyOnsite.state).toBe("blocked");
    const remotive = buildCollectionPlan({ version: 1, sourceMode: "selected-sources", sources: ["remotive"], methods: ["api"], workModes: ["Presencial"] });
    expect(remotive.state).toBe("blocked");
    expect(remotive.unsupportedFilters).toEqual(["workModes"]);
    const remoteOk = buildCollectionPlan({ version: 1, sourceMode: "selected-sources", sources: ["remoteok"], methods: ["api"], workModes: ["Presencial"] });
    expect(remoteOk.state).toBe("blocked");
    expect(remoteOk.unsupportedFilters).toEqual(["workModes"]);
  });

  it("TC-120 keeps all-enabled runs explicit when sources cannot apply a filter", () => {
    const plan = buildCollectionPlan({ version: 1, sourceMode: "all-enabled", methods: ["api"], workModes: ["Remoto"] });
    expect(plan.state).toBe("partial");
    expect(plan.connectors.map((connector) => connector.id)).toEqual(["remotive", "jobicy", "remoteok", "himalayas"]);
    expect(plan.skippedSources).toEqual(expect.arrayContaining([
      { source: "getonbrd", reason: "filter_not_supported" },
    ]));
    expect(plan.unsupportedFilters).toEqual(["workModes"]);
  });

  it("TC-122 handles connector fixtures that use their id as source identity", () => {
    const connector = {
      id: "jobicy",
      transport: "api" as const,
      provider: "native" as const,
      label: "Jobicy",
      endpoint: "https://example.com",
      capabilities: [],
      filterSupport: { keywords: () => "partial" as const },
      fetchJobs: vi.fn().mockResolvedValue([]),
    };
    const plan = buildCollectionPlan({ version: 1, sourceMode: "all-enabled", methods: ["api"], keywords: ["backend"] }, { connectors: [connector] });
    expect(plan.state).toBe("blocked");
    expect(plan.skippedSources).toEqual(expect.arrayContaining([{ source: "jobicy", reason: "filter_not_supported" }]));
  });
});
