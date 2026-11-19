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
      execution: { source: "remotive", sourceFamily: "remotive", method: "api", provider: "native" },
      diagnostics: { state: "partial", unavailableMethods: ["apify"] },
    });
  });

  it("TC-214 preserves the configured ATS board identity in the run receipt", () => {
    expect(buildSourceRunCriteria({
      version: 1, limit: 1, sourceMode: "selected-sources", sources: ["greenhouse"], methods: ["api"],
      keywords: [], locations: [], workModes: [], providerOptions: { atsBoards: [{ source: "greenhouse", board: "gitlab" }] },
    }, { id: "greenhouse:global:gitlab", sourceId: "greenhouse", transport: "api", provider: "native" })).toMatchObject({
      execution: { source: "greenhouse:global:gitlab", sourceFamily: "greenhouse" },
    });
  });
});
