import { isAbsolute, relative, resolve } from "node:path";

export type CollectCommandOptions = {
  outputPath?: string;
  query?: string;
  limit?: number;
};

/**
 * Manual-only CLI parameters. Invalid flags fail before any provider call.
 * Environment variables are supported for Windows npm versions that rewrite CLI flags.
 */
export function parseCollectArgs(args: string[], environment: Record<string, string | undefined> = process.env): CollectCommandOptions {
  const environmentValues = {
    output: environment.RADAR_COLLECT_OUTPUT ?? environment.npm_config_output,
    query: environment.RADAR_COLLECT_QUERY ?? environment.npm_config_query,
    limit: environment.RADAR_COLLECT_LIMIT ?? environment.npm_config_limit,
  };
  // npm 11 rewrites `--query value` into npm_config_query plus positional values.
  // Prefer the named environment values when that rewrite is observable.
  const npmForwarded = args.length > 0 && args.every((value) => !value.startsWith("--")) &&
    Object.values(environmentValues).some((value) => value !== undefined);
  if (npmForwarded) {
    const positionalQuery = args.find((value) => !/^\d+$/.test(value));
    const positionalLimit = args.find((value) => /^\d+$/.test(value));
    if (!environmentValues.query || environmentValues.query === "true" || environmentValues.query === "false" || /^\d+$/.test(environmentValues.query)) environmentValues.query = positionalQuery;
    const parsedLimit = Number(environmentValues.limit);
    if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) environmentValues.limit = positionalLimit;
  }
  const effectiveArgs = npmForwarded ? [] : args;

  if (effectiveArgs.length === 0 && environment.npm_config_unknown) {
    throw new Error("Argumento invalido. Usa --output, --query o --limit");
  }
  const options: CollectCommandOptions = {};
  const values: Record<string, string> = {};
  if (effectiveArgs.length === 0) {
    if (environmentValues.output) values["--output"] = environmentValues.output;
    if (environmentValues.query) values["--query"] = environmentValues.query;
    if (environmentValues.limit) values["--limit"] = environmentValues.limit;
  } else {
    if (effectiveArgs.length % 2 !== 0) {
      if (effectiveArgs[0] === "--output") throw new Error("Uso: npm run collect -- --output ruta/al/lote.json");
      throw new Error("Argumento invalido: cada opcion requiere un valor");
    }
    for (let i = 0; i < effectiveArgs.length; i += 2) {
      const flag = effectiveArgs[i], value = effectiveArgs[i + 1];
      if (!["--output", "--query", "--limit"].includes(flag) || !value || value.startsWith("--") || flag in values) {
        if (flag === "--output" && !value) throw new Error("Uso: npm run collect -- --output ruta/al/lote.json");
        throw new Error("Argumento invalido: --output, --query y --limit son las opciones permitidas");
      }
      values[flag] = value;
    }
  }

  if (values["--output"]) options.outputPath = values["--output"];
  if (values["--query"]) {
    const query = values["--query"].trim();
    if (query.length === 0 || query.length > 120) throw new Error("Consulta invalida: longitud entre 1 y 120 caracteres");
    options.query = query;
  }
  if (values["--limit"]) {
    const n = Number(values["--limit"]);
    if (!Number.isInteger(n) || n < 1 || n > 100) throw new Error("Limite invalido: debe estar entre 1 y 100");
    options.limit = n;
  }
  return options;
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
