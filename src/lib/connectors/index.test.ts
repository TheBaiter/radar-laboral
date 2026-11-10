import { describe, expect, it, vi } from "vitest";
import { createConnectors } from "./index";

describe("connector factory", () => {
  it("TC-048 returns only the five public connectors in every supported mode", () => {
    expect(createConnectors({ environment: {} })).toHaveLength(5);
    expect(createConnectors({ environment: { APIFY_RUN_MODE: "dry-run" } })).toHaveLength(5);
  });

  it("TC-101 freezes Apify even when a live environment is present", () => {
    const onError = vi.fn();
    const connectors = createConnectors({ environment: { APIFY_RUN_MODE: "live", APIFY_API_TOKEN: "secret" }, onApifyConfigError: onError });
    expect(connectors.map((connector) => connector.id)).toEqual(["remotive", "jobicy", "remoteok", "himalayas", "getonbrd"]);
    expect(onError).toHaveBeenCalledWith(expect.stringContaining("no se ejecutan Actors"));
  });
});
