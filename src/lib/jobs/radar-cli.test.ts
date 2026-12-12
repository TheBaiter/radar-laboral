import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";

const key = "radar-cli-" + randomUUID();
const input = "data/agent-staging/" + key + ".json";
const catalog = "data/local/" + key + ".json";
const url = "https://example.com/jobs/cli";
const run = (...args: string[]) => {
  const result = spawnSync(process.execPath, ["--import", "tsx", "scripts/radar.ts", ...args], {
    cwd: process.cwd(), env: { ...process.env, RADAR_LOCAL_DATA_FILE: catalog }, encoding: "utf8", timeout: 15_000,
  });
  if (result.error) throw result.error;
  return { code: result.status, data: JSON.parse(result.stdout || result.stderr) as Record<string, unknown> };
};
beforeEach(async () => {
  await mkdir(resolve("data/agent-staging"), { recursive: true });
  await writeFile(input, JSON.stringify({ version: 1, kind: "radar-offers", reviewedAt: new Date().toISOString(),
    offers: [{ url, title: "Synthetic vacancy", company: "Example Company" }] }));
});
afterEach(async () => {
  await rm(input, { force: true });
  await rm(catalog, { force: true });
});

describe("Radar CLI subprocess", () => {
  it("exposes the schema and a complete save/list/get/duplicate/close/archival round trip", () => {
    expect(run("help")).toMatchObject({ code: 0, data: { commands: { save: "save FILE" } } });
    expect(run("schema")).toMatchObject({ code: 0, data: { properties: { offers: expect.any(Object) } } });
    expect(run("validate", input)).toMatchObject({ code: 0, data: { written: 0 } });
    expect(run("save", input)).toMatchObject({ code: 0, data: { written: 1, readbackVerified: 1 } });
    expect(run("list")).toMatchObject({ code: 0, data: { count: 1 } });
    expect(run("get", url)).toMatchObject({ code: 0, data: { job: { url } } });
    expect(run("save", input)).toMatchObject({ code: 3, data: { written: 0, rejected: 1 } });
    expect(run("close", url)).toMatchObject({ code: 0, data: { outcome: "closed" } });
    expect(run("list")).toMatchObject({ code: 0, data: { count: 0 } });
    expect(run("list", "all")).toMatchObject({ code: 0, data: { count: 1 } });
    expect(run("stats")).toMatchObject({ code: 0, data: { total: 1, counts: { closed: 1 } } });
    expect(run("save", "package.json")).toMatchObject({ code: 2, data: { error: { code: "RADAR_FAILED" } } });
  }, 120_000);
});
