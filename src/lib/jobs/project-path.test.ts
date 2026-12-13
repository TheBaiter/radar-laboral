import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { resolveProjectPath } from "./project-path";

describe("project paths", () => {
  it("TC-030 keeps staging paths inside the project", () => {
    const root = resolve("synthetic-project");
    expect(resolveProjectPath("data/agent-staging/run.json", root)).toBe(resolve(root, "data", "agent-staging", "run.json"));
    expect(() => resolveProjectPath("../outside.json", root)).toThrow("dentro del proyecto");
    expect(() => resolveProjectPath(resolve(root, "..", "outside.json"), root)).toThrow("dentro del proyecto");
    if (process.platform === "win32") {
      expect(() => resolveProjectPath("D:\\other\\outside.json", "C:\\project")).toThrow("dentro del proyecto");
    }
  });
});
