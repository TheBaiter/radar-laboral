import { describe, expect, it, vi } from "vitest";
import { createConnectors } from "./index";

describe("connector factory", () => {
  it("TC-048 keeps Apify out of the collector unless live mode is explicit", () => {
    expect(createConnectors({ environment: {} })).toHaveLength(5);
    expect(createConnectors({ environment: { APIFY_RUN_MODE: "dry-run" } })).toHaveLength(5);
  });

  it("TC-049 adds Apify only with a valid capped configuration", () => {
    const connectors = createConnectors({ environment: { APIFY_RUN_MODE: "live", APIFY_API_TOKEN: "token", APIFY_ACTOR_ID: "owner~actor", APIFY_ALLOWED_ACTORS: "owner~actor", APIFY_BUDGET_USD: "1", APIFY_MAX_TOTAL_CHARGE_USD: "0.50" }, apifyUsage: { totalUsd: 0, unknownCostRuns: 0, ledgerStatus: "missing" }, recordApifyUsage: vi.fn() });
    expect(connectors.map((connector) => connector.id)).toEqual(["remotive", "jobicy", "remoteok", "himalayas", "getonbrd", "apify"]);
  });

  it("TC-050 isolates invalid Apify configuration and reports the reason", () => {
    const onError = vi.fn();
    expect(createConnectors({ environment: { APIFY_RUN_MODE: "live" }, onApifyConfigError: onError })).toHaveLength(5);
    expect(onError).toHaveBeenCalledWith(expect.stringContaining("token"));
  });

  it("TC-051 blocks live Apify when the local budget is exhausted or unknown", () => {
    const environment = { APIFY_RUN_MODE: "live", APIFY_API_TOKEN: "token", APIFY_ACTOR_ID: "owner~actor", APIFY_ALLOWED_ACTORS: "owner~actor", APIFY_BUDGET_USD: "1", APIFY_MAX_TOTAL_CHARGE_USD: "0.50" };
    const onError = vi.fn();
    expect(createConnectors({ environment, apifyUsage: { totalUsd: 1, unknownCostRuns: 0, ledgerStatus: "valid" }, onApifyConfigError: onError })).toHaveLength(5);
    expect(createConnectors({ environment, apifyUsage: { totalUsd: 0, unknownCostRuns: 1, ledgerStatus: "valid" }, onApifyConfigError: onError })).toHaveLength(5);
    expect(createConnectors({ environment, apifyUsage: { totalUsd: 0, unknownCostRuns: 0, ledgerStatus: "invalid" }, onApifyConfigError: onError })).toHaveLength(5);
    expect(createConnectors({ environment, apifyUsage: { totalUsd: 0, unknownCostRuns: 0, ledgerStatus: "invalid" }, recordApifyUsage: vi.fn(), onApifyConfigError: onError })).toHaveLength(5);
    expect(onError).toHaveBeenCalledWith(expect.stringContaining("bloqueado"));
    expect(createConnectors({ environment: { APIFY_RUN_MODE: "live" } })).toHaveLength(5);
    expect(createConnectors({ environment, apifyUsage: { totalUsd: 0, unknownCostRuns: 0, ledgerStatus: "missing" } })).toHaveLength(5);
    expect(createConnectors({ environment, recordApifyUsage: vi.fn() })).toHaveLength(5);
  });
});
