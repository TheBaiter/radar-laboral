import { describe, expect, it } from "vitest";
import { getSelectedViewState } from "./selected-offers-client";

const snapshot = (status: "loading" | "ready" | "unavailable" | "error", ids: string[] = []) => ({
  status,
  versions: {},
  ids,
  statuses: {},
});

describe("selected-offers view state", () => {
  it("TC-198 keeps loading and error distinct from an empty result", () => {
    expect(getSelectedViewState(snapshot("loading"))).toBe("loading");
    expect(getSelectedViewState(snapshot("error"))).toBe("error");
    expect(getSelectedViewState(snapshot("ready"))).toBe("empty");
  });

  it("TC-199 keeps unavailable persistence distinct and recognizes selected results", () => {
    expect(getSelectedViewState(snapshot("unavailable"))).toBe("unavailable");
    expect(getSelectedViewState(snapshot("ready", ["00000000-0000-4000-8000-000000000001"]))).toBe("ready");
  });
});
