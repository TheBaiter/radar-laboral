import { readdir, readFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { validateConventions, type ConventionFile } from "../src/lib/conventions";

async function collectFiles(directory: string): Promise<ConventionFile[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: ConventionFile[] = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collectFiles(path));
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push({ path: relative(process.cwd(), path), content: await readFile(path, "utf8") });
  }
  return files;
}

const root = resolve(process.cwd());
const files = [...await collectFiles(join(root, "src")), ...await collectFiles(join(root, "scripts"))];
const findings = validateConventions(files, await readFile(join(root, "package.json"), "utf8"));

if (findings.length) {
  process.stderr.write(`${JSON.stringify({ event: "conventions.failed", findings }, null, 2)}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`${JSON.stringify({ event: "conventions.passed", filesScanned: files.length })}\n`);
}

