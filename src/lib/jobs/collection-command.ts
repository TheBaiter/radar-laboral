import { isAbsolute, relative, resolve } from "node:path";

export type CollectCommandOptions = {
  outputPath?: string;
};

/**
 * Parses the small public CLI contract for collection without coupling it to
 * provider, filesystem, or persistence side effects.
 */
export function parseCollectArgs(args: string[], environment: Record<string, string | undefined> = process.env): CollectCommandOptions {
  if (args.length === 0 && (environment.RADAR_COLLECT_OUTPUT || environment.npm_config_output)) {
    return { outputPath: environment.RADAR_COLLECT_OUTPUT ?? environment.npm_config_output };
  }
  if (args.length === 0 && environment.npm_config_unknown) throw new Error("Argumento invalido. Usa --output ruta/al/lote.json");

  const outputIndex = args.indexOf("--output");
  if (outputIndex === -1) {
    if (args.length > 0) throw new Error("Argumento invalido. Usa --output ruta/al/lote.json");
    return {};
  }

  const outputPath = args[outputIndex + 1];
  if (!outputPath || outputPath.startsWith("--") || args.length !== 2) {
    throw new Error("Uso: npm run collect -- --output ruta/al/lote.json");
  }

  return { outputPath };
}

/**
 * Keeps generated batches inside the repository so private staging material
 * cannot be written to an accidental external temporary location.
 */
export function resolveProjectPath(inputPath: string, projectRoot: string): string {
  const outputPath = resolve(projectRoot, inputPath);
  const relativePath = relative(projectRoot, outputPath);
  if (isAbsolute(relativePath) || relativePath.startsWith("..")) {
    throw new Error("La ruta de salida debe permanecer dentro del proyecto");
  }
  return outputPath;
}

/** Keeps collector output inside the ignored staging directory, not just anywhere in the checkout. */
export function resolveStagingPath(inputPath: string, projectRoot: string): string {
  const outputPath = resolveProjectPath(inputPath, projectRoot);
  const stagingRoot = resolve(projectRoot, "data", "agent-staging");
  const relativePath = relative(stagingRoot, outputPath);
  if (isAbsolute(relativePath) || relativePath.startsWith("..")) {
    throw new Error("La ruta debe permanecer dentro de data/agent-staging");
  }
  return outputPath;
}
