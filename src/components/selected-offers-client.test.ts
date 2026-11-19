import { describe, expect, it } from "vitest";
import { getSelectedResultCountLabel, getSelectedTabLabel, getSelectedViewState } from "./selected-offers-client";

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

  it("TC-204 does not present unavailable states as a zero-count result", () => {
    expect(getSelectedTabLabel(snapshot("loading"))).toBe("Seleccionadas (cargando…)");
    expect(getSelectedTabLabel(snapshot("error"))).toBe("Seleccionadas");
    expect(getSelectedTabLabel(snapshot("unavailable"))).toBe("Seleccionadas");
    expect(getSelectedTabLabel(snapshot("ready", ["00000000-0000-4000-8000-000000000001"]))).toBe("Seleccionadas (1)");
    expect(getSelectedResultCountLabel(snapshot("loading"), 0)).toBe("Consultando…");
    expect(getSelectedResultCountLabel(snapshot("unavailable"), 0)).toBe("No disponible");
    expect(getSelectedResultCountLabel(snapshot("error"), 0)).toBe("No disponible");
    expect(getSelectedResultCountLabel(snapshot("ready"), 0)).toBe("0 oportunidades");
    expect(getSelectedResultCountLabel(snapshot("ready"), 1)).toBe("1 oportunidad");
  });
});
