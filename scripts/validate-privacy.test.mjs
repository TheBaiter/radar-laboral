import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const guard = fileURLToPath(new URL("./validate-privacy.mjs", import.meta.url));
const root = dirname(dirname(guard));
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));

function fixture(run) {
  const cwd = mkdtempSync(join(root, ".privacy-test-"));
  const git = (...args) => execFileSync("git", args, { cwd, env, stdio: "pipe" });
  const write = (path, content) => {
    const target = join(cwd, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  };
  const check = () => {
    const result = spawnSync(process.execPath, [guard], { cwd, env, encoding: "utf8" });
    assert.ok(result.status === 0 || /Privacy check blocked commit:/.test(result.stderr), result.stderr);
    return result;
  };
  try {
    git("init", "-q");
    git("config", "user.name", "Synthetic Test");
    git("config", "user.email", "synthetic@example.invalid");
    // Do not inherit another repository's hooks for this isolated synthetic fixture.
    mkdirSync(join(cwd, "fixture-hooks"));
    git("config", "core.hooksPath", "fixture-hooks");
    write(".gitignore", readFileSync(join(root, ".gitignore")));
    git("add", ".gitignore");
    run({ cwd, git, write, check });
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

test("allows generic docs, public job metadata and placeholders", () => fixture(({ git, write, check }) => {
  write("Agent/README.md", "Keep personal answers in usuario/.\nNombre: <confirmed name>\n");
  write("jobs.json", '{"salary":"1000 USD","location":"Example City"}\n');
  write(".env.example", "SUPABASE_SERVICE_ROLE_KEY=replace-with-local-service-role-key\n");
  git("add", "Agent/README.md", "jobs.json", ".env.example");
  assert.equal(check().status, 0);
}));

test("blocks forced additions and already tracked private paths, permits removal from index", () => fixture(({ git, write, check }) => {
  write("usuario/Entrevista-laboral.md", "synthetic");
  git("add", "-f", "usuario/Entrevista-laboral.md");
  assert.equal(check().status, 1);
  git("commit", "-qm", "synthetic legacy fixture");
  assert.equal(check().status, 1);
  git("rm", "--cached", "usuario/Entrevista-laboral.md");
  assert.equal(check().status, 0);
}));

test("blocks generated catalog and case variants even without ignore rules", () => fixture(({ git, write, check }) => {
  for (const path of ["UsUaRiO/note.md", "data/local/catalog.json", "data/agent-runs/run.json", "data/agent-staging/offers.json", "notes/CV-example.pdf", "notes/CV.pdf", "notes/example_CV_2026.pdf", "notes/Currículum-vitae.docx", "notes/memoria.md", "notes/Pre-entrevista.md", ".env.local"]) {
    write(path, "synthetic");
    git("add", "-f", "--", path);
    assert.equal(check().status, 1, path);
    git("rm", "--cached", "--", path);
  }
}));

test("checks staged content rather than unstaged working-tree edits and does not echo values", () => fixture(({ git, write, check }) => {
  const sample = "Nombre completo: Synthetic Person\nSalario deseado: 12345 TEST\n";
  write("Agent/generic.md", sample);
  git("add", "Agent/generic.md");
  write("Agent/generic.md", "Generic guide\n");
  const result = check();
  assert.equal(result.status, 1);
  assert.doesNotMatch(result.stderr, /Synthetic Person|12345/);
  git("add", "Agent/generic.md");
  write("Agent/generic.md", sample);
  assert.equal(check().status, 0);
}));

test("blocks shared personal run metadata and labeled personal data", () => fixture(({ git, write, check }) => {
  for (const [path, content] of [
    ["Agent/data/sources.json", '{"lastSearch":{"areas":["Example City"]}}'],
    ["Agent/notes.md", "**Pretensión salarial:** 12345 TEST\n"],
    ["Agent/profile.json", '{\n  "desiredSalary": "12345 TEST"\n}'],
    ["Agent/profile.json", '{"preferredLocations":["Example City"]}'],
    ["Agent/notes.md", "-----BEGIN PRIVATE KEY-----\nsynthetic\n"],
    ["Agent/notes.md", "OPENAI_API_KEY=synthetic-secret\n"],
  ]) {
    write(path, content);
    git("add", "--", path);
    assert.equal(check().status, 1, path);
    git("rm", "--cached", "--", path);
  }
}));

test("private locations and common interview/CV files are ignored", () => fixture(({ git }) => {
  for (const path of ["usuario/memoria.md", "USUARIO/notes.md", "data/local/catalog.json", "data/agent-runs/run.json", "data/agent-staging/offers.json", "notes/Entrevista-laboral.md", "notes/Pre-entrevista.md", "notes/CV-example.pdf", "notes/CV.pdf", "notes/example_CV_2026.pdf", "notes/Currículum-vitae.docx", "notes/memoria.md", "notes/Curriculum-vitae.docx", ".env.local"]) {
    assert.ok(git("check-ignore", "--no-index", "--", path).length, path);
  }
  assert.throws(() => git("check-ignore", "--no-index", "--", ".env.example"));
}));

test("the actual pre-commit script rejects a forced private file before other checks", () => fixture(({ cwd, git, write }) => {
  write("scripts/validate-privacy.mjs", readFileSync(guard));
  write("package.json", JSON.stringify({ scripts: { "validate:privacy": "node scripts/validate-privacy.mjs" } }));
  write(".husky/pre-commit", readFileSync(join(root, ".husky/pre-commit")));
  chmodSync(join(cwd, ".husky/pre-commit"), 0o755);
  git("config", "core.hooksPath", ".husky");
  write("usuario/memoria.md", "synthetic");
  git("add", "-f", "usuario/memoria.md");
  assert.throws(() => git("commit", "-qm", "must not commit"), (error) => {
    assert.match(String(error.stderr), /Privacy check blocked commit:/);
    assert.doesNotMatch(String(error.stdout), /test:privacy|validate:conventions/);
    return true;
  });
  assert.throws(() => git("rev-parse", "--verify", "HEAD"));
}));

test("fails closed outside a Git repository", () => {
  // This fixture contains a deliberately invalid Git directory path.
  const result = spawnSync(process.execPath, [guard], { cwd: root, env: { ...env, GIT_DIR: join(root, "nonexistent-privacy-test-git") }, encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /could not inspect the Git index/);
});
