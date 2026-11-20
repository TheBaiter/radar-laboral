import { describe, expect, it, vi } from "vitest";
import { searchSourceCatalog } from "./search-catalog";

describe("catalogo de fuentes de busqueda", () => {
  it("TC-177 keeps ATS in requires-configuration rather than silently enabling network calls", () => {
    expect(searchSourceCatalog.filter((source) => source.availability === "requires-configuration").map((source) => source.id))
      .toEqual(["greenhouse", "lever", "ashby", "local-web"]);
  });
  it("TC-115 keeps native sources enabled and LinkedIn explicitly unavailable", () => {
    expect(searchSourceCatalog.filter((source) => source.availability === "enabled").map((source) => source.id))
      .toEqual(["remotive", "jobicy", "remoteok", "himalayas", "getonbrd"]);
    expect(searchSourceCatalog.find((source) => source.id === "linkedin")).toMatchObject({
      availability: "unavailable",
      methods: ["api"],
      provider: "native",
    });
    expect(searchSourceCatalog.find((source) => source.id === "local-web")).toMatchObject({
      availability: "requires-configuration",
      methods: ["authorized-scraping"],
    });
  });

  it("TC-183 fails fast when a required ATS catalog entry is missing", async () => {
    vi.resetModules();
    vi.doMock("../connectors/catalog", () => ({ connectorCatalog: [] }));
    try {
      await expect(import("./search-catalog")).rejects.toThrow("Falta el catalogo de fuente ATS");
    } finally {
      vi.doUnmock("../connectors/catalog");
      vi.resetModules();
    }
  });
});
