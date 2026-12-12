import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { collectOptionsToSearchCriteria, parseCollectArgs, resolveProjectPath } from "./collection-command";

describe("contrato del comando collect", () => {
  it("TC-180 permits vetted ATS board references from CLI without altering legacy defaults", () => {
    const options = parseCollectArgs(["--sources", "greenhouse", "--ats-boards", "greenhouse:acme", "--source-mode", "selected-sources"]);
    expect(collectOptionsToSearchCriteria(options).providerOptions.atsBoards).toEqual([{ source: "greenhouse", board: "acme" }]);
    expect(() => collectOptionsToSearchCriteria(parseCollectArgs(["--ats-boards", "evil:../admin"]))).toThrow();
  });

  it("TC-231 parses the explicit local-employer source and allowlist", () => {
    const options = parseCollectArgs([
      "--sources", "local-web",
      "--methods", "authorized-scraping",
      "--source-mode", "selected-sources",
      "--local-employers", "mutual-22-de-septiembre",
    ]);
    expect(collectOptionsToSearchCriteria(options)).toMatchObject({
      sources: ["local-web"],
      methods: ["authorized-scraping"],
      providerOptions: { localEmployerIds: ["mutual-22-de-septiembre"] },
    });
  });

  it("TC-028 parses the optional staging output", () => {
    expect(parseCollectArgs([])).toEqual({});
    expect(parseCollectArgs(["--output", "data/agent-staging/run.json"])).toEqual({ outputPath: "data/agent-staging/run.json" });
    expect(parseCollectArgs([], { npm_config_output: "data/agent-staging/npm-run.json" })).toEqual({ outputPath: "data/agent-staging/npm-run.json" });
    expect(parseCollectArgs([], { RADAR_COLLECT_OUTPUT: "data/agent-staging/env-run.json" })).toEqual({ outputPath: "data/agent-staging/env-run.json" });
  });

  it("TC-029 rejects unknown or incomplete arguments", () => {
    expect(() => parseCollectArgs(["--unknown"])).toThrow("Argumento invalido");
    expect(() => parseCollectArgs([], { npm_config_unknown: "true" })).toThrow("Argumento invalido");
    expect(() => parseCollectArgs(["--output"])).toThrow("Uso: npm run collect");
    expect(() => parseCollectArgs(["--output", ""])).toThrow("Uso: npm run collect");
    expect(() => parseCollectArgs(["--output", "one.json", "extra"])).toThrow("Uso: npm run collect");
  });

  it("TC-086 supports explicit agent search parameters and rejects excessive limits", () => {
    expect(parseCollectArgs(["--query", "Backend .NET", "--limit", "20", "--output", "data/agent-staging/run.json"]))
      .toEqual({ outputPath: "data/agent-staging/run.json", query: "Backend .NET", limit: 20 });
    expect(parseCollectArgs([], { RADAR_COLLECT_QUERY: "TypeScript", RADAR_COLLECT_LIMIT: "10" }))
      .toEqual({ query: "TypeScript", limit: 10 });
    expect(parseCollectArgs(["Backend .NET", "20"], { npm_config_query: "Backend .NET", npm_config_limit: "20" }))
      .toEqual({ query: "Backend .NET", limit: 20 });
    expect(parseCollectArgs(["Backend", "20"], { npm_config_query: "true", npm_config_limit: "101" }))
      .toEqual({ query: "Backend", limit: 20 });
    expect(() => parseCollectArgs(["--limit", "1000"])).toThrow("Limite invalido");
    expect(() => parseCollectArgs(["--query", "x".repeat(121)])).toThrow("Consulta invalida");
    expect(() => parseCollectArgs(["--query", "test", "--query", "repeat"])).toThrow("Argumento invalido");
  });

  it("TC-030 keeps staging paths inside the project", () => {
    const root = resolve("synthetic-project");
    expect(resolveProjectPath("data/agent-staging/run.json", root)).toBe(resolve(root, "data", "agent-staging", "run.json"));
    expect(() => resolveProjectPath("../outside.json", root)).toThrow("dentro del proyecto");
    expect(() => resolveProjectPath(resolve(root, "..", "outside.json"), root)).toThrow("dentro del proyecto");
    if (process.platform === "win32") {
      expect(() => resolveProjectPath("D:\\other\\outside.json", "C:\\project")).toThrow("dentro del proyecto");
    }
  });

  it("TC-102 parses source and mechanism lists into the shared search contract", () => {
    const options = parseCollectArgs(["--sources", "remotive,jobicy", "--methods", "api", "--keywords", ".NET,C#", "--locations", "Argentina", "--work-modes", "Remoto", "--source-mode", "selected-sources"]);
    expect(options).toMatchObject({ sources: ["remotive", "jobicy"], methods: ["api"], keywords: [".NET", "C#"], locations: ["Argentina"], workModes: ["Remoto"], sourceMode: "selected-sources" });
    expect(collectOptionsToSearchCriteria(options)).toMatchObject({ version: 1, sourceMode: "selected-sources", sources: ["remotive", "jobicy"], methods: ["api"], locations: ["Argentina"], workModes: ["Remoto"], limit: 25 });
  });

  it("TC-209 keeps the default all-enabled mode compatible with the search contract", () => {
    expect(collectOptionsToSearchCriteria(parseCollectArgs(["--query", "Backend", "--limit", "5"])))
      .toMatchObject({ sourceMode: "all-enabled", sources: ["remotive", "jobicy", "remoteok", "himalayas", "getonbrd"], query: "Backend", limit: 5 });
  });

  it("TC-103 rejects unknown sources or mechanisms before any provider call", () => {
    expect(() => collectOptionsToSearchCriteria(parseCollectArgs(["--sources", "unknown"]))).toThrow("Configuracion de busqueda invalida");
    expect(() => collectOptionsToSearchCriteria(parseCollectArgs(["--methods", "browser"]))).toThrow("Configuracion de busqueda invalida");
    expect(() => parseCollectArgs(["--locations", ","])).toThrow("Valor invalido para --locations");
    expect(() => collectOptionsToSearchCriteria(parseCollectArgs(["--source-mode", "selected-sources"]))).toThrow("selected-sources requiere");
    expect(() => collectOptionsToSearchCriteria({ sourceMode: "selected-sources" })).toThrow("selected-sources requiere");
  });

  it("TC-111 forwards extended environment configuration when flags are absent", () => {
    const options = parseCollectArgs([], {
      RADAR_COLLECT_SOURCES: "remotive",
      RADAR_COLLECT_METHODS: "api",
      RADAR_COLLECT_KEYWORDS: ".NET,C#",
      RADAR_COLLECT_LOCATIONS: "Argentina",
      RADAR_COLLECT_WORK_MODES: "Remoto",
      RADAR_COLLECT_SOURCE_MODE: "selected-sources",
    });
    expect(collectOptionsToSearchCriteria(options)).toMatchObject({ sources: ["remotive"], methods: ["api"], keywords: [".NET", "C#"], locations: ["Argentina"], workModes: ["Remoto"], sourceMode: "selected-sources" });
  });

  it("TC-116 reconstructs npm-forwarded lists and rejects conflicting source mode", () => {
    const options = parseCollectArgs(["remotive", "authorized-scraping"], {
      npm_config_sources: "true",
      npm_config_methods: "true",
    });
    expect(options).toEqual({ sources: ["remotive"], methods: ["authorized-scraping"] });
    expect(parseCollectArgs(["Backend", "20"], { npm_config_query: "true", npm_config_limit: "true" }))
      .toEqual({ query: "Backend", limit: 20 });
    expect(parseCollectArgs(["Backend"], { npm_config_query: "20" })).toEqual({ query: "Backend" });
    expect(parseCollectArgs(["Backend"], { npm_config_query: "false" })).toEqual({ query: "Backend" });
    expect(() => collectOptionsToSearchCriteria(parseCollectArgs(["remotive"], { npm_config_sources: "true", npm_config_methods: "true" })))
      .toThrow("Configuracion de busqueda invalida");
    expect(() => collectOptionsToSearchCriteria({ sources: ["remotive"], sourceMode: "all-enabled" })).toThrow("selected-sources");
  });
});
