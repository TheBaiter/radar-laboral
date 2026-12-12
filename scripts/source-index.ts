import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { readSourceDirectory } from "../src/lib/jobs/source-directory-data";
import { renderDirectory } from "../src/lib/jobs/source-directory.mjs";

async function main() {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length === 1 && args[0] !== "--check")) throw new Error("USAGE");
  const check = args[0] === "--check";
  const root = resolve("Agent/data/sources");
  const files = renderDirectory(readSourceDirectory()) as Record<string, string>;
  // Never silently leave orphaned pages. Remove obsolete generated files explicitly after review.
  async function list(path: string): Promise<string[]> {
    const entries = await readdir(join(root, path), { withFileTypes: true });
    const result: string[] = [];
    for (const entry of entries) {
      const relative = path ? path + "/" + entry.name : entry.name;
      if (entry.isSymbolicLink()) throw new Error("INVALID_SOURCE_VIEW_PATH");
      if (entry.isDirectory()) result.push(...await list(relative));
      else if (entry.isFile()) result.push(relative);
    }
    return result;
  }
  let existing: string[];
  try { existing = await list(""); } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT" || check) throw error;
    existing = [];
  }
  const obsolete = existing.filter(path => !Object.hasOwn(files, path));
  if (obsolete.length) {
    process.stderr.write(JSON.stringify({ error: "OBSOLETE_SOURCE_VIEWS", files: obsolete }) + "\n");
    process.exitCode = 2;
    return;
  }
  const stale: string[] = [];
  for (const [path, content] of Object.entries(files)) {
    const target = join(root, path);
    if (check) {
      const actual = await readFile(target, "utf8").catch(error => {
        if (error.code === "ENOENT") return "";
        throw error;
      });
      if (actual.replace(/\r\n/g, "\n") !== content) stale.push(path);
    } else {
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, content, "utf8");
    }
  }
  process.stdout.write(JSON.stringify({ operation: check ? "check" : "generate", files: Object.keys(files).length, stale }) + "\n");
  if (stale.length) process.exitCode = 2;
}

main().catch(() => { process.stderr.write(JSON.stringify({ error: "SOURCE_INDEX_FAILED" }) + "\n"); process.exitCode = 2; });
