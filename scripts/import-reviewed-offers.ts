import { readFile, realpath, stat } from "node:fs/promises";
import { isAbsolute, relative, resolve } from "node:path";
import { prepareReviewedOffers, reviewedOfferInputSchema } from "../src/lib/jobs/reviewed-import";
import { saveRadarBatch } from "../src/lib/jobs/radar-client";

const MAX_INPUT_BYTES = 256_000;

/** Safe staging diagnostics shared with Radar. Never expose paths or parser excerpts. */
export class StagingError extends Error {
  constructor(readonly reason: "INVALID_PATH" | "NOT_FOUND" | "NOT_FILE" | "TOO_LARGE" | "INVALID_JSON" | "UNREADABLE") {
    super(reason);
  }
}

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
export async function readReviewedImportFile(inputPath: string, projectRoot: string, maxBytes = MAX_INPUT_BYTES): Promise<unknown> {
  const staging = resolve(projectRoot, "data/agent-staging");
  const target = resolve(projectRoot, inputPath);
  if (!insideDirectory(staging, target) || !target.endsWith(".json")) {
    throw new StagingError("INVALID_PATH");
  }
  try {
    const realRoot = await realpath(projectRoot);
    const realFile = await realpath(target);
    const realStaging = resolve(realRoot, "data/agent-staging");
    if (!insideDirectory(realStaging, realFile)) throw new StagingError("INVALID_PATH");
    const info = await stat(realFile);
    if (!info.isFile()) throw new StagingError("NOT_FILE");
    if (info.size > maxBytes) throw new StagingError("TOO_LARGE");
    return JSON.parse(await readFile(realFile, "utf8")) as unknown;
  } catch (error) {
    if (error instanceof StagingError) throw error;
    if (error instanceof SyntaxError) throw new StagingError("INVALID_JSON");
    if (error instanceof Error && "code" in error && error.code === "ENOENT") throw new StagingError("NOT_FOUND");
    throw new StagingError("UNREADABLE");
  }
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
  const reviewed = reviewedOfferInputSchema.parse(input);
  const receipt = await saveRadarBatch({ ...reviewed, kind: "radar-offers" }, "save");
  process.stdout.write(JSON.stringify(receipt) + "\n");
  if (receipt.rejected) process.exitCode = 3;
}

const isDirectInvocation = process.argv[1]?.replaceAll("\\", "/").endsWith("/import-reviewed-offers.ts");
if (isDirectInvocation) {
  main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : "Error desconocido";
    // Never echo input rows, private files or provider data.
    const code = message.startsWith("PERSISTENCE_UNAVAILABLE") ? "PERSISTENCE_UNAVAILABLE" : "IMPORT_FAILED";
    process.stderr.write(JSON.stringify({ version: 1, error: { code, message: code === "PERSISTENCE_UNAVAILABLE" ?
      "No hay persistencia local disponible" : "No se pudo validar o importar el archivo revisado" } }) + "\n");
    process.exitCode = code === "PERSISTENCE_UNAVAILABLE" ? 6 : 2;
  });
}
