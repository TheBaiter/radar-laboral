import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { readSourceDirectory } from "./source-directory-data";
import { directoryTags, queryDirectory, renderDirectory } from "./source-directory.mjs";

describe("offline source directory", () => {
  const rows = readSourceDirectory();
  it("preserves all records and distinct namespaced IDs", () => {
    expect(rows).toHaveLength(808);
    expect(new Set(rows.map(row => row.key)).size).toBe(rows.length);
    expect(rows.filter(row => row.kind === "candidate")).toHaveLength(727);
    expect(rows.filter(row => row.kind === "employer")).toHaveLength(48);
    expect(rows.filter(row => row.kind === "ats")).toHaveLength(14);
  });
  it("filters exact AND tags, country and category and paginates without losing results", () => {
    const args = { tags: ["argentina", "job-board"], country: "Argentina", category: "portal", kind: "candidate" };
    const first = queryDirectory(rows, { ...args, limit: 5 });
    const second = queryDirectory(rows, { ...args, offset: 5, limit: 5 });
    expect(first.total).toBeGreaterThan(5);
    expect(first.nextOffset).toBe(5);
    expect(first.items.every(row => row.tags.includes("argentina") && row.tags.includes("job-board"))).toBe(true);
    expect(second.items.some(row => first.items.some(other => other.key === row.key))).toBe(false);
    expect(queryDirectory(rows, {}).count).toBe(25);
    expect(queryDirectory(rows, { tags: ["nonexistent-tag"] }).count).toBe(0);
    expect(directoryTags(rows)).toContainEqual({ tag: "local-employer", count: 48 });
  });
  it("returns detailed metadata only for an exact ID, retaining access status", () => {
    expect(queryDirectory(rows, { id: "source:remotive" }).items[0]).toMatchObject({ entry: { machineUrl: expect.any(String) } });
    expect(queryDirectory(rows, {}).items[0]).not.toHaveProperty("entry");
    expect(queryDirectory(rows, { id: "candidate:unknown" }).total).toBe(0);
  });
  it("keeps all generated pages synchronized with canonical data", () => {
    const root = resolve("Agent/data/sources");
    const files = renderDirectory(rows) as Record<string, string>;
    const actual = readdirSync(root, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile())
      .map(entry => resolve(entry.parentPath, entry.name).slice(root.length + 1).replaceAll("\\", "/")).sort();
    expect(actual).toEqual(Object.keys(files).sort());
    for (const [path, content] of Object.entries(files)) {
      expect(readFileSync(resolve(root, path), "utf8").replace(/\r\n/g, "\n")).toBe(content);
    }
  });
});
