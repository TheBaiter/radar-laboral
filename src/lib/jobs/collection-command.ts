import { isAbsolute, relative, resolve } from "node:path";
import { parseAtsBoardReferences, parseSearchCriteria, type SearchCriteria } from "./search-contract";

export type CollectCommandOptions = {
  outputPath?: string;
  query?: string;
  limit?: number;
  keywords?: string[];
  locations?: string[];
  workModes?: string[];
  sources?: string[];
  methods?: string[];
  sourceMode?: string;
  atsBoards?: string[];
  localEmployerIds?: string[];
};

function parseList(value: string, flag: string): string[] {
  const values = value.split(",").map((item) => item.trim()).filter(Boolean);
  if (values.length === 0) throw new Error(`Valor invalido para ${flag}: usa una lista separada por comas`);
  return values;
}

/**
 * Manual-only CLI parameters. Invalid flags fail before any provider call.
 * Environment variables are supported for Windows npm versions that rewrite CLI flags.
 */
export function parseCollectArgs(args: string[], environment: Record<string, string | undefined> = process.env): CollectCommandOptions {
  const environmentValues = {
    output: environment.RADAR_COLLECT_OUTPUT ?? environment.npm_config_output,
    query: environment.RADAR_COLLECT_QUERY ?? environment.npm_config_query,
    limit: environment.RADAR_COLLECT_LIMIT ?? environment.npm_config_limit,
    keywords: environment.RADAR_COLLECT_KEYWORDS ?? environment.npm_config_keywords,
    locations: environment.RADAR_COLLECT_LOCATIONS ?? environment.npm_config_locations,
    workModes: environment.RADAR_COLLECT_WORK_MODES ?? environment.npm_config_work_modes,
    sources: environment.RADAR_COLLECT_SOURCES ?? environment.npm_config_sources,
    methods: environment.RADAR_COLLECT_METHODS ?? environment.npm_config_methods,
    sourceMode: environment.RADAR_COLLECT_SOURCE_MODE ?? environment.npm_config_source_mode,
    atsBoards: environment.RADAR_COLLECT_ATS_BOARDS ?? environment.npm_config_ats_boards,
    localEmployerIds: environment.RADAR_COLLECT_LOCAL_EMPLOYERS ?? environment.npm_config_local_employers,
  };
  // npm 11 rewrites `--query value` into npm_config_query plus positional values.
  // Prefer the named environment values when that rewrite is observable.
  const npmForwarded = args.length > 0 && args.every((value) => !value.startsWith("--")) &&
    Object.values(environmentValues).some((value) => value !== undefined);
  if (npmForwarded) {
    const queryWasConfigured = environmentValues.query !== undefined;
    const limitWasConfigured = environmentValues.limit !== undefined;
    const forwardedFlags: Array<[keyof typeof environmentValues, string]> = [
      ["output", "--output"], ["query", "--query"], ["limit", "--limit"],
      ["keywords", "--keywords"], ["locations", "--locations"], ["workModes", "--work-modes"],
      ["sources", "--sources"], ["methods", "--methods"], ["sourceMode", "--source-mode"], ["atsBoards", "--ats-boards"], ["localEmployerIds", "--local-employers"],
    ];
    let positionalIndex = 0;
    forwardedFlags.forEach(([key]) => {
      if (environmentValues[key] === "true") environmentValues[key] = args[positionalIndex++] ?? environmentValues[key];
    });
    const positionalQuery = args.find((value) => !/^\d+$/.test(value));
    const positionalLimit = args.find((value) => /^\d+$/.test(value));
    if (queryWasConfigured && (environmentValues.query === "false" || /^\d+$/.test(environmentValues.query!))) environmentValues.query = positionalQuery;
    const parsedLimit = Number(environmentValues.limit);
    if (limitWasConfigured && (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100)) environmentValues.limit = positionalLimit;
  }
  const effectiveArgs = npmForwarded ? [] : args;

  if (effectiveArgs.length === 0 && environment.npm_config_unknown) {
    throw new Error("Argumento invalido. Usa las opciones permitidas de collect");
  }
  const options: CollectCommandOptions = {};
  const values: Record<string, string> = {};
  if (effectiveArgs.length === 0) {
    const environmentFlags: Record<string, string | undefined> = {
      "--output": environmentValues.output,
      "--query": environmentValues.query,
      "--limit": environmentValues.limit,
      "--keywords": environmentValues.keywords,
      "--locations": environmentValues.locations,
      "--work-modes": environmentValues.workModes,
      "--sources": environmentValues.sources,
      "--methods": environmentValues.methods,
      "--source-mode": environmentValues.sourceMode,
      "--ats-boards": environmentValues.atsBoards,
      "--local-employers": environmentValues.localEmployerIds,
    };
    Object.entries(environmentFlags).forEach(([flag, value]) => { if (value) values[flag] = value; });
  } else {
    if (effectiveArgs.length % 2 !== 0) {
      if (effectiveArgs[0] === "--output") throw new Error("Uso: npm run collect -- --output ruta/al/lote.json");
      throw new Error("Argumento invalido: cada opcion requiere un valor");
    }
    for (let i = 0; i < effectiveArgs.length; i += 2) {
      const flag = effectiveArgs[i], value = effectiveArgs[i + 1];
      if (!["--output", "--query", "--limit", "--keywords", "--locations", "--work-modes", "--sources", "--methods", "--source-mode", "--ats-boards", "--local-employers"].includes(flag) || !value || value.startsWith("--") || flag in values) {
        if (flag === "--output" && !value) throw new Error("Uso: npm run collect -- --output ruta/al/lote.json");
        throw new Error("Argumento invalido: opciones de collect no reconocida o repetida");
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
  if (values["--keywords"]) options.keywords = parseList(values["--keywords"], "--keywords");
  if (values["--locations"]) options.locations = parseList(values["--locations"], "--locations");
  if (values["--work-modes"]) options.workModes = parseList(values["--work-modes"], "--work-modes");
  if (values["--sources"]) options.sources = parseList(values["--sources"], "--sources");
  if (values["--methods"]) options.methods = parseList(values["--methods"], "--methods");
  if (values["--source-mode"]) options.sourceMode = values["--source-mode"];
  if (values["--ats-boards"]) options.atsBoards = parseList(values["--ats-boards"], "--ats-boards");
  if (values["--local-employers"]) options.localEmployerIds = parseList(values["--local-employers"], "--local-employers");
  return options;
}

/** Converts legacy CLI flags into the versioned search input used by every runner. */
export function collectOptionsToSearchCriteria(options: CollectCommandOptions): SearchCriteria {
  if (options.sourceMode === "all-enabled" && options.sources) {
    throw new Error("Configuracion de busqueda invalida: sources solo se puede usar con sourceMode=selected-sources");
  }
  const sourceMode = options.sourceMode ?? (options.sources ? "selected-sources" : "all-enabled");
  return parseSearchCriteria({
    version: 1,
    query: options.query,
    keywords: options.keywords,
    locations: options.locations,
    workModes: options.workModes,
    limit: options.limit,
    sourceMode,
    ...(sourceMode === "selected-sources" && options.sources ? { sources: options.sources } : {}),
    methods: options.methods,
    ...((options.atsBoards || options.localEmployerIds) ? {
      providerOptions: {
        ...(options.atsBoards ? { atsBoards: parseAtsBoardReferences(options.atsBoards) } : {}),
        ...(options.localEmployerIds ? { localEmployerIds: options.localEmployerIds } : {}),
      },
    } : {}),
  });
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
