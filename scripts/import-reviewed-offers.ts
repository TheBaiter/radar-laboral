import { readFile, realpath, stat } from "node:fs/promises";
import { isAbsolute, relative, resolve } from "node:path";
import nextEnv from "@next/env";
import { prepareReviewedOffers } from "../src/lib/jobs/reviewed-import";
import { persistJobs, getSupabaseAdminClient } from "../src/lib/supabase/admin";
import { resolveProjectPath } from "../src/lib/jobs/collection-command";

nextEnv.loadEnvConfig(process.cwd());

const MAX_INPUT_BYTES = 256_000;

export function parseReviewedImportArgs(args: readonly string[]): { file: string; persist: boolean } {
  const isPersist = args.includes("--persist");
  const flags = args.filter((arg) => arg === "--persist");
  const fileArgs = args.filter((arg) => arg !== "--persist");
  if (flags.length > 1 || fileArgs.length !== 2 || fileArgs[0] !== "--file" ||
    !fileArgs[1] || fileArgs[1].startsWith("--")) {
    throw new Error("Uso: npx tsx scripts/import-reviewed-offers.ts --file data/agent-staging/ofertas.json [--persist]");
  }
  return { file: fileArgs[1], persist: isPersist };
}

function insideDirectory(root: string, target: string): boolean {
  const path = relative(root, target);
  return path.length > 0 && !path.startsWith("..") && !isAbsolute(path);
}

/** Strictly reads one ignored staging file; symlinks may not escape the project. */
export async function readReviewedImportFile(inputPath: string, projectRoot: string): Promise<unknown> {
  const staging = resolve(projectRoot, "data/agent-staging");
  const target = resolveProjectPath(inputPath, projectRoot);
  if (!insideDirectory(staging, target) || !target.endsWith(".json")) {
    throw new Error("El archivo debe ser JSON y estar dentro de data/agent-staging");
  }
  const realRoot = await realpath(projectRoot);
  const realFile = await realpath(target);
  const realStaging = resolve(realRoot, "data/agent-staging");
  if (!insideDirectory(realStaging, realFile)) throw new Error("No se permiten archivos fuera del staging");
  const info = await stat(realFile);
  if (!info.isFile() || info.size > MAX_INPUT_BYTES) throw new Error("Archivo inválido o demasiado grande (máximo 256 KB)");
  return JSON.parse(await readFile(realFile, "utf8")) as unknown;
}

async function main() {
  const args = parseReviewedImportArgs(process.argv.slice(2));
  const input = await readReviewedImportFile(args.file, process.cwd());
  const prepared = prepareReviewedOffers(input);
  if (!args.persist) {
    process.stdout.write(JSON.stringify({
      version: 1, operation: "preview", origin: "local-file", source: "human-review",
      received: prepared.received, unique: prepared.unique, duplicates: prepared.duplicates,
      persisted: 0, sourceHosts: prepared.sourceHosts,
      notice: "Datos suministrados manualmente: enlaces y vigencia no comprobados por el sistema",
    }) + "\n");
    return;
  }
  if (process.env.RADAR_DATA_MODE !== "supabase" || !getSupabaseAdminClient()) {
    throw new Error("PERSISTENCE_UNAVAILABLE: se requiere Supabase real y credenciales del servidor");
  }
  const persisted = await persistJobs(prepared.jobs);
  if (persisted.insertedOrUpdated !== prepared.unique) {
    throw new Error("La persistencia no confirmó todos los elementos");
  }
  process.stdout.write(JSON.stringify({
    version: 1, operation: "persist", origin: "supabase", source: "human-review",
    received: prepared.received, unique: prepared.unique, duplicates: prepared.duplicates,
    insertedOrUpdated: persisted.insertedOrUpdated,
    sourceHosts: prepared.sourceHosts,
    notice: "Ofertas informadas manualmente; no se verificó su vigencia mediante scraping",
  }) + "\n");
}

const isDirectInvocation = process.argv[1]?.replaceAll("\\", "/").endsWith("/import-reviewed-offers.ts");
if (isDirectInvocation) {
  main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : "Error desconocido";
    // Never echo input rows, private files or provider data.
    const code = message.startsWith("PERSISTENCE_UNAVAILABLE") ? "PERSISTENCE_UNAVAILABLE" : "IMPORT_FAILED";
    process.stderr.write(JSON.stringify({ version: 1, error: { code, message: code === "PERSISTENCE_UNAVAILABLE" ?
      "Supabase no configurado en modo real" : "No se pudo validar o importar el archivo revisado" } }) + "\n");
    process.exitCode = code === "PERSISTENCE_UNAVAILABLE" ? 6 : 2;
  });
}
