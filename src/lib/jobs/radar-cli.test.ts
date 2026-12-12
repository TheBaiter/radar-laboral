import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { execFile, spawnSync } from "node:child_process";
import { mkdir, readdir, rm, stat, symlink, utimes, writeFile } from "node:fs/promises";
import { readLocalCatalog, updateLocalCatalog } from "./local-store";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";

const key = "radar-cli-" + randomUUID();
const input = "data/agent-staging/" + key + ".json";
const catalog = "data/local/" + key + ".json";
const url = "https://example.com/jobs/cli";
const runWithMode = (mode: string, ...args: string[]) => {
  const result = spawnSync(process.execPath, ["--import", "tsx", "scripts/radar.ts", ...args], {
    cwd: process.cwd(), env: { ...process.env, RADAR_DATA_MODE: mode, RADAR_LOCAL_DATA_FILE: catalog }, encoding: "utf8", timeout: 15_000,
  });
  if (result.error) throw result.error;
  return { code: result.status, data: JSON.parse(result.stdout || result.stderr) as Record<string, unknown> };
};
const run = (...args: string[]) => runWithMode("local", ...args);
const lock = catalog + ".lock";
const extraInputs = [1, 2, 3].map(n => input + n + ".json");

/** Launch independent CLI processes, retaining structured partial-success receipts. */
function concurrent(...args: string[]) {
  return new Promise<{ code: number; written: number; readbackVerified: number; rows: { outcome: string }[] }>((done, reject) => {
    execFile(process.execPath, ["--import", "tsx", "scripts/radar.ts", ...args], {
      env: { ...process.env, RADAR_DATA_MODE: "local", RADAR_LOCAL_DATA_FILE: catalog }, timeout: 20000,
    }, (error, stdout, stderr) => {
      if (error && error.code !== 3) return reject(new Error(stderr || error.message));
      try { done({ code: error?.code ?? 0, ...JSON.parse(stdout) }); } catch (cause) { reject(cause); }
    });
  });
}
beforeEach(async () => {
  await mkdir(resolve("data/agent-staging"), { recursive: true });
  await writeFile(input, JSON.stringify({ version: 1, kind: "radar-offers", reviewedAt: new Date().toISOString(),
    offers: [{ url, title: "Synthetic vacancy", company: "Example Company" }] }));
});
afterEach(async () => {
  await Promise.all(extraInputs.map(path => rm(path, { force: true })));
  await rm(lock, { recursive: true, force: true });
  await rm(input, { force: true });
  await rm(catalog, { force: true });
});

describe("Radar CLI subprocess", () => {
  it("queries source knowledge independently of the job catalog and demo mode", async () => {
    expect(run("help", "sources")).toMatchObject({ code: 0, data: { usage: expect.stringContaining("--tag") } });
    expect(runWithMode("demo", "sources", "--tag", "argentina", "--tag", "job-board", "--limit", "2"))
      .toMatchObject({ code: 0, data: { operation: "sources", count: 2, nextOffset: 2 } });
    expect(run("sources", "--id", "source:remotive")).toMatchObject({ code: 0, data: { items: [{ key: "source:remotive", entry: { machineUrl: expect.any(String) } }] } });
    expect(run("sources", "--limit", "101")).toMatchObject({ code: 2, data: { error: { code: "USAGE" } } });
    expect(run("sources", "--kind", "candidate", "--kind", "source")).toMatchObject({ code: 2, data: { error: { code: "USAGE" } } });
    expect(run("sources", "--id", "source:unknown").code).toBe(3);
    await expect(stat(catalog)).rejects.toMatchObject({ code: "ENOENT" });
  }, 60000);

  it("combines exact tags and inclusive UTC dates, distinguishes legacy dates and groups active offers", async () => {
    const reviewedAt = new Date(Date.now() - 3 * 86400000).toISOString();
    const day = reviewedAt.slice(0, 10);
    const offer = { url, title: "Example position", company: "Example Company", location: "City", tags: ["A B", "A B"] };
    await writeFile(input, JSON.stringify({ version: 1, kind: "radar-offers", reviewedAt,
      offers: [offer, { ...offer, url: url + "2", tags: ["Other"] }] }));
    expect(run("save", input).code).toBe(0);
    const state = await updateLocalCatalog(s => ({ ...s, jobs: s.jobs.map((job, i) => i ? { ...job, lifecycle: undefined } : job) }), catalog);
    const saved = state.jobs[0].lifecycle!.firstSavedAt!.slice(0, 10);
    expect(run("list", "all", "--date", "verified", "--from", day, "--to", day)).toMatchObject({ data: { count: 1, jobs: [{ url }] } });
    expect(run("list", "--from", saved)).toMatchObject({ data: { count: 1 } });
    expect(run("list", "--to", day)).toMatchObject({ data: { count: 0 } });
    expect(run("stats", "--tag", "A B", "--from", saved)).toMatchObject({ data: { total: 1,
      activeByTag: [{ label: "A B", count: 1 }], activeByLocation: [{ label: "City", count: 1 }] } });
    expect(run("list", "--tag", "A")).toMatchObject({ data: { count: 0 } });
    for (const args of [["--from", "2025-02-29"], ["--from", saved, "--to", day], ["--date", "saved"],
      ["--tag", "x", "--tag", "y"], ["--unknown"]]) {
      expect(run("list", ...args)).toMatchObject({ code: 2, data: { error: { code: "USAGE" } } });
    }
  }, 60000);

  it("refuses legacy lock files and linked lock directories without clearing them", async () => {
    await writeFile(lock, "");
    expect(run("save", input)).toMatchObject({ code: 2, data: { error: { code: "INVALID_CATALOG_LOCK" } } });
    await rm(lock);
    const target = resolve("data/agent-staging", key);
    await mkdir(target);
    try {
      await symlink(target, lock, "junction");
      expect(run("save", input)).toMatchObject({ code: 2, data: { error: { code: "INVALID_CATALOG_LOCK" } } });
      expect((await stat(target)).isDirectory()).toBe(true);
    } finally {
      await rm(lock, { force: true, recursive: true });
      await rm(target, { recursive: true, force: true });
    }
  }, 30000);

  it("recovers a dead writer, respects old live locks and serializes overlapping save/refresh processes", async () => {
    const dead = spawnSync(process.execPath, ["-e", "process.exit(0)"]);
    expect(dead.status).toBe(0);
    await mkdir(lock);
    await writeFile(resolve(lock, dead.pid + "-" + randomUUID()), "");
    const first = await Promise.all([concurrent("save", input), concurrent("save", input)]);
    expect(first.map(r => r.code).sort()).toEqual([0, 3]);
    expect(first.map(r => r.rows[0].outcome).sort()).toEqual(["duplicate", "inserted"]);
    const state = await updateLocalCatalog(s => ({ ...s, savedJobIds: [s.jobs[0].id] }), catalog);
    const original = state.jobs[0];
    const time = Date.parse(original.lifecycle!.lastVerifiedAt!);
    await Promise.all(extraInputs.map((path, i) => writeFile(path, JSON.stringify({
      version: 1, kind: "radar-offers", reviewedAt: new Date(time + (i + 1) * 1000).toISOString(),
      offers: [{ url: i === 2 ? url + "2" : url, title: "Update " + i, company: "Example Company" }],
    }))));
    const writes: ReturnType<typeof concurrent>[] = [];
    await updateLocalCatalog(async s => {
      await utimes(lock, 1, 1);
      writes.push(concurrent("refresh", extraInputs[0]), concurrent("refresh", extraInputs[1]),
        concurrent("save", extraInputs[2]), concurrent("refresh", input));
      await expect.poll(async () => (await readdir("data/local")).filter(name =>
        name.startsWith(key + ".json.lock.")).length, { timeout: 7000 }).toBe(4);
      expect((await readLocalCatalog(catalog))?.jobs).toEqual(s.jobs);
      return s;
    }, catalog);
    const results = await Promise.all(writes);
    for (const result of results) expect(result.readbackVerified).toBe(result.written);
    expect(results[1].rows[0].outcome).toBe("refreshed");
    expect(results[2].rows[0].outcome).toBe("inserted");
    expect(results[3].rows[0].outcome).toBe("outdated");
    const final = await readLocalCatalog(catalog);
    expect(final?.jobs).toHaveLength(2);
    expect(final?.jobs[0]).toMatchObject({ id: original.id, title: "Update 1", lifecycle: { firstSavedAt: original.lifecycle!.firstSavedAt } });
    expect(final?.savedJobIds).toEqual([original.id]);
    expect(final?.sourceLinks).toHaveLength(2);
    await expect(stat(lock)).rejects.toMatchObject({ code: "ENOENT" });
  }, 60000);

  it("requires an unchanged explicit cleanup preview and retains duplicate suppression", async () => {
    expect(run("save", input).code).toBe(0);
    await updateLocalCatalog(state => ({ ...state, jobs: state.jobs.map(job => ({ ...job,
      lifecycle: { ...job.lifecycle!, firstSavedAt: "2000-01-01T00:00:00.000Z" } })) }), catalog);
    expect(run("close", url).code).toBe(0);
    const day = new Date().toISOString().slice(0, 10);
    const preview = run("cleanup", "preview", day);
    expect(preview).toMatchObject({ code: 0, data: { count: 1, removed: 0 } });
    expect(run("cleanup", "apply", day, "0".repeat(64))).toMatchObject({ code: 2, data: { error: { code: "CLEANUP_CHANGED" } } });
    expect(run("cleanup", "apply", day, String(preview.data.token))).toMatchObject({ code: 0, data: { removed: 1, readbackVerified: 1 } });
    expect(run("list", "all")).toMatchObject({ code: 0, data: { count: 0 } });
    expect(run("stats")).toMatchObject({ code: 0, data: { removedTotal: 1 } });
    expect(run("save", input)).toMatchObject({ code: 3, data: { rows: [{ outcome: "removed" }] } });
  }, 60000);

  it("teaches the offline flow with a valid example and command-specific help", async () => {
    const help = runWithMode("demo");
    expect(help).toMatchObject({ code: 0, data: { file: expect.stringContaining("data/agent-staging/") } });
    await writeFile(input, JSON.stringify(help.data.example));
    expect(run("validate", input)).toMatchObject({ code: 0, data: { received: 1, written: 0 } });
    await expect(stat(catalog)).rejects.toMatchObject({ code: "ENOENT" });
    expect(run("help", "refresh")).toMatchObject({ code: 0, data: { usage: "refresh FILE", description: expect.stringContaining("newer") } });
    expect(run("save")).toMatchObject({ code: 2, data: { error: { code: "USAGE", usage: "save FILE" } } });
    expect(run("help", "constructor")).toMatchObject({ code: 2, data: { error: { code: "USAGE" } } });
    expect(runWithMode("demo", "list", "bad")).toMatchObject({ code: 2, data: { error: { usage: expect.stringContaining("list [") } } });
  }, 30000);

  it("distinguishes staging failures without reflecting input or writing the catalog", async () => {
    expect(run("validate", input + ".json")).toMatchObject({ code: 2, data: { error: { reason: "NOT_FOUND" } } });
    await writeFile(input, "private-invalid-json");
    const invalid = run("save", input);
    expect(invalid).toMatchObject({ code: 2, data: { error: {
      code: "RADAR_FAILED", reason: "INVALID_JSON", hint: expect.stringContaining("JSON syntax"),
    } } });
    expect(JSON.stringify(invalid)).not.toContain("private-invalid-json");
    expect(JSON.stringify(invalid)).not.toContain(key);
    await writeFile(input, " ".repeat(4_000_001));
    expect(run("validate", input)).toMatchObject({ code: 2, data: { error: { reason: "TOO_LARGE" } } });
    await expect(stat(catalog)).rejects.toMatchObject({ code: "ENOENT" });
  }, 30000);

  it("loads shared .env.local settings in a standalone CLI process", async () => {
    const root = resolve("data/agent-staging", key);
    await mkdir(root);
    try {
      await writeFile(resolve(root, ".env.local"), "RADAR_DATA_MODE=demo\n");
      const env = { ...process.env, NODE_ENV: "development" } as NodeJS.ProcessEnv;
      delete env.RADAR_DATA_MODE;
      delete env.__NEXT_PROCESSED_ENV;
      const result = spawnSync(process.execPath, ["--import", "tsx", resolve("scripts/radar.ts"), "stats"], {
        cwd: root, env, encoding: "utf8", timeout: 15000,
      });
      expect(result.status).toBe(2);
      expect(JSON.parse(result.stderr).error.code).toBe("DEMO_MODE");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  }, 20000);

  it("exposes the schema and a complete save/list/get/duplicate/close/archival round trip", () => {
    expect(runWithMode("demo", "save", input)).toMatchObject({ code: 2, data: { error: { code: "DEMO_MODE" } } });
    expect(run("help")).toMatchObject({ code: 0, data: { commands: { save: "save FILE" } } });
    expect(run("schema")).toMatchObject({ code: 0, data: { properties: { offers: expect.any(Object) } } });
    expect(run("validate", input)).toMatchObject({ code: 0, data: { written: 0 } });
    expect(run("save", input)).toMatchObject({ code: 0, data: { written: 1, readbackVerified: 1 } });
    expect(run("list")).toMatchObject({ code: 0, data: { count: 1, jobs: [{ isNew: true }] } });
    expect(run("stats")).toMatchObject({ data: { newActive: 1, activeBySource: [{ label: "example.com", count: 1 }] } });
    expect(run("get", url)).toMatchObject({ code: 0, data: { job: { url } } });
    expect(run("save", input)).toMatchObject({ code: 3, data: { written: 0, rejected: 1 } });
    expect(run("close", url)).toMatchObject({ code: 0, data: { outcome: "closed" } });
    expect(run("list")).toMatchObject({ code: 0, data: { count: 0 } });
    expect(run("list", "all")).toMatchObject({ code: 0, data: { count: 1 } });
    expect(run("stats")).toMatchObject({ code: 0, data: { total: 1, counts: { closed: 1 } } });
    expect(run("save", "package.json")).toMatchObject({ code: 2, data: { error: { code: "RADAR_FAILED", reason: "INVALID_PATH" } } });
  }, 120_000);
});
