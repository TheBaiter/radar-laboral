import { describe, expect, it } from "vitest";
import { getApifyReadiness } from "./readiness";

const liveEnvironment = { APIFY_RUN_MODE: "live", APIFY_API_TOKEN: "token", APIFY_ACTOR_ID: "owner~actor", APIFY_ALLOWED_ACTORS: "owner~actor", APIFY_BUDGET_USD: "1", APIFY_MAX_TOTAL_CHARGE_USD: "0.5" };

describe("Apify readiness", () => {
  it("TC-067 reports disabled without live mode", () => {
    expect(getApifyReadiness({})).toMatchObject({ state: "disabled" });
  });

  it("TC-068 reports ready only when the ledger and budget are safe", () => {
    expect(getApifyReadiness(liveEnvironment, { totalUsd: 0.25, unknownCostRuns: 0, ledgerStatus: "valid" })).toMatchObject({ state: "ready", remainingBudgetUsd: 0.75 });
  });

  it("TC-069 blocks invalid, unknown-cost, and exhausted usage", () => {
    expect(getApifyReadiness(liveEnvironment, { totalUsd: 0, unknownCostRuns: 0, ledgerStatus: "invalid" }).state).toBe("blocked");
    expect(getApifyReadiness(liveEnvironment, { totalUsd: 0, unknownCostRuns: 1, ledgerStatus: "valid" }).state).toBe("blocked");
    expect(getApifyReadiness(liveEnvironment, { totalUsd: 1, unknownCostRuns: 0, ledgerStatus: "valid" }).state).toBe("blocked");
  });

  it("TC-070 blocks malformed live configuration with the reason", () => {
    expect(getApifyReadiness({ ...liveEnvironment, APIFY_ACTOR_ID: "other" })).toMatchObject({ state: "blocked", reason: expect.stringContaining("APIFY_ALLOWED_ACTORS") });
  });
});
