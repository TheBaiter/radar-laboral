import { describe, expect, it } from "vitest";
import { parseCollectArgs, resolveProjectPath, resolveStagingPath } from "./collection-command";

describe("contrato del comando collect", () => {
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
    expect(() => parseCollectArgs(["--output", "one.json", "extra"])).toThrow("Uso: npm run collect");
  });

  it("TC-030 keeps staging paths inside the project", () => {
    expect(resolveProjectPath("data/agent-staging/run.json", "D:\\Programas\\radar-laboral")).toBe("D:\\Programas\\radar-laboral\\data\\agent-staging\\run.json");
    expect(() => resolveProjectPath("..\\outside.json", "D:\\Programas\\radar-laboral")).toThrow("dentro del proyecto");
    expect(() => resolveProjectPath("D:\\other\\outside.json", "C:\\project")).toThrow("dentro del proyecto");
    expect(resolveStagingPath("data/agent-staging/run.json", "D:\\Programas\\radar-laboral")).toBe("D:\\Programas\\radar-laboral\\data\\agent-staging\\run.json");
    expect(() => resolveStagingPath("data/demo/jobs.json", "D:\\Programas\\radar-laboral")).toThrow("data/agent-staging");
  });
});
