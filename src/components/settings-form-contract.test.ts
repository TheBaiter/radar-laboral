import { describe, expect, it } from "vitest";
import { settingsToSearchCriteria, splitTechnicalList } from "./settings-form-contract";

describe("contrato del formulario de busqueda", () => {
  it("TC-181 serializes public ATS board references without user identity", () => {
    expect(settingsToSearchCriteria({ query: "", keywords: "", locations: "", workModes: [], limit: 25, sourceMode: "selected-sources", sources: ["lever"], atsBoards: "lever-eu:alpha\nlever-eu:alpha" })).toMatchObject({
      providerOptions: { atsBoards: [{ source: "lever", board: "alpha", region: "eu" }] },
    });
  });

  it("TC-143 normalizes comma-separated technical values without identity data", () => {
    expect(splitTechnicalList(" .NET, C#, .NET, ")).toEqual([".NET", "C#"]);
  });

  it("TC-144 keeps all-enabled criteria free of an implicit source list", () => {
    expect(settingsToSearchCriteria({ query: "Backend", keywords: "API, .NET", locations: "Argentina", workModes: ["Remoto"], limit: 10, sourceMode: "all-enabled", sources: ["remotive"] })).toEqual({
      version: 1,
      query: "Backend",
      keywords: ["API", ".NET"],
      locations: ["Argentina"],
      workModes: ["Remoto"],
      limit: 10,
      sourceMode: "all-enabled",
      methods: ["api"],
    });
  });

  it("TC-145 includes sources only when the user explicitly chooses selected mode", () => {
    expect(settingsToSearchCriteria({ query: "", keywords: "", locations: "", workModes: [], limit: 25, sourceMode: "selected-sources", sources: ["remotive", "jobicy"] })).toMatchObject({ sourceMode: "selected-sources", sources: ["remotive", "jobicy"] });
  });

  it("TC-234 selects the official-site method when local employers are included", () => {
    expect(settingsToSearchCriteria({
      query: "",
      keywords: "",
      locations: "Cruz del Eje",
      workModes: [],
      limit: 25,
      sourceMode: "selected-sources",
      sources: ["local-web"],
    })).toMatchObject({ methods: ["api", "authorized-scraping"], sources: ["local-web"] });
  });
});
