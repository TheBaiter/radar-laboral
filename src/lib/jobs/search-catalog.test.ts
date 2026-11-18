import { describe, expect, it } from "vitest";
import { searchSourceCatalog } from "./search-catalog";

describe("catalogo de fuentes de busqueda", () => {
  it("TC-115 keeps native sources enabled and LinkedIn explicitly unavailable", () => {
    expect(searchSourceCatalog.filter((source) => source.availability === "enabled").map((source) => source.id))
      .toEqual(["remotive", "jobicy", "remoteok", "himalayas", "getonbrd"]);
    expect(searchSourceCatalog.find((source) => source.id === "linkedin")).toMatchObject({
      availability: "unavailable",
      methods: ["api"],
      provider: "native",
    });
  });
});
