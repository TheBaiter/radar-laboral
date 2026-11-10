import { describe, expect, it } from "vitest";
import { getApifyConfig } from "./config";

describe("Apify configuration", () => {
  it("TC-032 keeps Apify disabled by default and applies safe bounds", () => {
    const config = getApifyConfig({});
    expect(config.runMode).toBe("disabled");
    expect(config.maxItems).toBe(25);
    expect(config.maxTotalChargeUsd).toBeUndefined();
  });

  it("TC-033 accepts live mode only with credentials and an explicit spend cap", () => {
    const config = getApifyConfig({ APIFY_RUN_MODE: "live", APIFY_API_TOKEN: "secret-is-not-stored", APIFY_ACTOR_ID: "owner~actor", APIFY_ALLOWED_ACTORS: "owner~actor", APIFY_BUDGET_USD: "2", APIFY_MAX_TOTAL_CHARGE_USD: "0.75", APIFY_INPUT_JSON: '{"query":"React"}', APIFY_MAX_ITEMS: "10", APIFY_TIMEOUT_SECS: "120" });
    expect(config).toMatchObject({ runMode: "live", actorId: "owner~actor", maxTotalChargeUsd: 0.75, budgetUsd: 2, maxItems: 10, timeoutSecs: 120, input: { query: "React" } });
  });

  it("TC-034 rejects live mode without an explicit cap", () => {
    expect(() => getApifyConfig({ APIFY_RUN_MODE: "live", APIFY_API_TOKEN: "token", APIFY_ACTOR_ID: "owner~actor" })).toThrow("presupuesto");
    expect(() => getApifyConfig({ APIFY_RUN_MODE: "live", APIFY_API_TOKEN: "token", APIFY_ACTOR_ID: "owner~actor", APIFY_ALLOWED_ACTORS: "other", APIFY_BUDGET_USD: "1", APIFY_MAX_TOTAL_CHARGE_USD: "0.5" })).toThrow("APIFY_ALLOWED_ACTORS");
  });

  it("TC-035 rejects malformed input and out-of-range limits", () => {
    expect(() => getApifyConfig({ APIFY_INPUT_JSON: "not-json" })).toThrow("APIFY_INPUT_JSON");
    expect(() => getApifyConfig({ APIFY_INPUT_JSON: "[]" })).toThrow("objeto JSON");
    expect(() => getApifyConfig({ APIFY_MAX_ITEMS: "0" })).toThrow("entre 1 y 1000");
  });

  it("TC-036 accepts dry-run without credentials and rejects invalid modes", () => {
    expect(getApifyConfig({ APIFY_RUN_MODE: "dry-run" }).runMode).toBe("dry-run");
    expect(() => getApifyConfig({ APIFY_RUN_MODE: "other" })).toThrow();
  });

  it("TC-071 rejects an Apify base URL outside the trusted HTTPS origin", () => {
    expect(() => getApifyConfig({ APIFY_BASE_URL: "https://attacker.example" })).toThrow("APIFY_BASE_URL");
    expect(() => getApifyConfig({ APIFY_BASE_URL: "http://api.apify.com" })).toThrow("APIFY_BASE_URL");
    expect(() => getApifyConfig({ APIFY_BASE_URL: "https://api.apify.com:8443" })).toThrow("APIFY_BASE_URL");
    expect(() => getApifyConfig({ APIFY_BASE_URL: "https://api.apify.com/custom" })).toThrow("APIFY_BASE_URL");
  });
});
