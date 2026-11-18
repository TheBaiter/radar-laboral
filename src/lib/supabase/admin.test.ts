import { describe, expect, it } from "vitest";
import { buildSourceRunCriteria } from "./admin";

describe("snapshot de source_runs", () => {
  it("TC-114 records requested criteria and effective source execution metadata", () => {
    expect(buildSourceRunCriteria({
      version: 1,
      limit: 10,
      sourceMode: "selected-sources",
      sources: ["remotive"],
      methods: ["api"],
      keywords: [],
      locations: [],
      workModes: [],
      providerOptions: {},
    }, { id: "remotive", sourceId: "remotive", transport: "api", provider: "native" }, {
      state: "partial",
      skippedSources: [{ source: "linkedin", reason: "unavailable" }],
      unavailableMethods: ["apify"],
      unsupportedFilters: ["locations"],
    })).toMatchObject({
      version: 1,
      sources: ["remotive"],
      methods: ["api"],
      execution: { source: "remotive", method: "api", provider: "native" },
      diagnostics: { state: "partial", unavailableMethods: ["apify"] },
    });
  });
});
