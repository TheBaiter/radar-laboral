import { describe, expect, it } from "vitest";
import { parseSearchCriteria, searchCriteriaSchema } from "./search-contract";

describe("contrato versionado de busqueda", () => {
  it("TC-176 validates configured public ATS board entries and denies unsafe paths", () => {
    const config = parseSearchCriteria({ version: 1, sourceMode: "selected-sources", sources: ["lever"], providerOptions: { atsBoards: [{ source: "lever", board: "alpha", region: "eu" }] } });
    expect(config.providerOptions.atsBoards).toEqual([{ source: "lever", board: "alpha", region: "eu" }]);
    expect(() => parseSearchCriteria({ version: 1, providerOptions: { atsBoards: [{ source: "ashby", board: "../private" }] } })).toThrow();
    expect(() => parseSearchCriteria({ version: 1, providerOptions: { atsBoards: [{ source: "greenhouse", board: "alpha", region: "eu" }] } })).toThrow();
  });

  it("TC-104 applies safe technical defaults without personal fields", () => {
    expect(parseSearchCriteria({ version: 1 })).toMatchObject({
      version: 1,
      limit: 25,
      sourceMode: "all-enabled",
      sources: ["remotive", "jobicy", "remoteok", "himalayas", "getonbrd"],
      methods: ["api"],
      keywords: [],
      locations: [],
      workModes: [],
      providerOptions: {},
    });
  });

  it("TC-105 validates source, mechanism, provider options, and unknown keys", () => {
    expect(parseSearchCriteria({
      version: 1,
      sourceMode: "selected-sources",
      sources: ["linkedin"],
      methods: ["api"],
      providerOptions: { apify: { actorId: "owner~actor", source: "linkedin" } },
    }).sources).toEqual(["linkedin"]);
    expect(() => parseSearchCriteria({ version: 1, sources: ["unknown"] })).toThrow("Configuracion de busqueda invalida");
    expect(() => parseSearchCriteria({ version: 1, methods: ["browser"] })).toThrow("Configuracion de busqueda invalida");
    expect(() => parseSearchCriteria({ version: 1, unexpected: true })).toThrow("Configuracion de busqueda invalida");
    expect(() => parseSearchCriteria({ version: 1, sourceMode: "all-enabled", sources: ["remotive"] })).toThrow("sources solo se puede usar");
    expect(() => parseSearchCriteria({ version: 1, sourceMode: "selected-sources" })).toThrow("selected-sources requiere");
    expect(() => parseSearchCriteria({ version: 1, sourceMode: "selected-sources", sources: [] })).toThrow("Configuracion de busqueda invalida");
    expect(searchCriteriaSchema.safeParse({ version: 1, locations: ["Argentina", "Argentina"] }).success).toBe(true);
  });

  it("TC-182 rejects duplicate ATS boards after normalization", () => {
    expect(() => parseSearchCriteria({
      version: 1,
      sourceMode: "selected-sources",
      sources: ["lever"],
      providerOptions: { atsBoards: [{ source: "lever", board: "Team" }, { source: "lever", board: "team" }] },
    })).toThrow("Tableros duplicados");
  });

  it("TC-230 keeps local employer selection technical and bounded", () => {
    const config = parseSearchCriteria({
      version: 1,
      sourceMode: "selected-sources",
      sources: ["local-web"],
      methods: ["authorized-scraping"],
      locations: ["Cruz del Eje"],
      providerOptions: { localEmployerIds: ["mutual-22-de-septiembre"] },
    });
    expect(config.providerOptions.localEmployerIds).toEqual(["mutual-22-de-septiembre"]);
    expect(() => parseSearchCriteria({ version: 1, providerOptions: { localEmployerIds: ["not valid"] } })).toThrow();
  });
});
