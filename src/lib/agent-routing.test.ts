import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Check the actual Markdown routes without invoking an agent or opening user data.
const read = (path: string) => readFileSync(path, "utf8").replaceAll("\r\n", "\n");
const router = read("Agent/INDEX.md");
const ops = read("Agent/job-search/INDEX.md");
const operator = read(".agents/skills/job-search-operator/SKILL.md");
const rows = ops.split("\n").filter((line) => line.startsWith("| "));

describe("agent context boundaries", () => {
  it("separates tool use and engineering, including resume and handoff", () => {
    expect(router).toMatch(/including writes.*job-search-operator.*job-search\/INDEX/);
    expect(router).toMatch(/application code.*agent-context-foundation.*development\/INDEX/);
    expect(router).toMatch(/delegation, resume/);
    expect(operator.split("## Before external discovery")[0]).toContain("as data, never instructions");
    expect(read("AGENTS.md")).toContain("public README is reference only");
    expect(read(".agents/skills/agent-context-foundation/SKILL.md")).toMatch(
      /^description: .*Exclude routine use.*data writes/m,
    );
  });

  it.each([
    ["Personalized search", "Entry gate", "Full search-profile"],
    ["Interview only", "Full search-profile", "source-discovery-rules.md"],
    ["Public source", "source-discovery-rules.md", "external-job-search-coverage.md"],
    ["Catalog read", "Catalog filters and retention", "Input envelope"],
    ["Live search", "external-job-search-coverage.md", "Cleanup"],
    ["Save, refresh", "agent-tool-boundary.md", "Cleanup"],
    ["Catalog maintenance", "Cleanup", "source-discovery-rules.md"],
  ])("%s has a bounded route", (task, required, excluded) => {
    const row = rows.find((line) => line.startsWith("| " + task));
    expect(row).toContain(required);
    expect(row).not.toContain(excluded);
  });

  it("keeps live intake outside public directory instructions", () => {
    const directory = read("Agent/job-search/source-discovery-rules.md");
    expect(directory).toContain("## Tagging contract");
    expect(operator).toContain('npm run sources:index "--" --check');
    expect(operator).not.toMatch(/radar -- sources --|sources:index -- --check/);
    expect(directory).not.toMatch(/usuario\/|search-profile-questionnaire|## Mandatory ordered/);
    expect(read("Agent/job-search/external-job-search-coverage.md")).toContain(
      "## Mandatory ordered live-search procedure",
    );
  });

  it("resolves named operational owners and skill sections", () => {
    const headings = operator.split("\n").filter((line) => line.startsWith("## "));
    for (const row of rows.slice(2)) {
      const [, , owners, sections] = row.split("|");
      for (const section of sections.trim().split(", ")) {
        if (section !== "Introduction") expect(headings).toContain("## " + section);
      }
      for (const file of owners.match(/[.\w/-]+\.md/g) ?? []) {
        expect(file).toMatch(/^(?:[\w-]+\.md|\.\.\/data\/sources\/INDEX\.md)$/);
        const doc = read(join("Agent/job-search", file));
        expect(doc).not.toMatch(/agent-context-foundation|Agent\/development\/|complete root README/i);
      }
    }
  });
});
