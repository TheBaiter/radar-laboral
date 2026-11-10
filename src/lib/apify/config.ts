import { z } from "zod";

const runModeSchema = z.enum(["disabled", "dry-run", "live"]);
const defaultBaseUrl = "https://api.apify.com";
const allowedBaseUrlHost = "api.apify.com";

export type ApifyRunMode = z.infer<typeof runModeSchema>;

export type ApifyConfig = {
  runMode: ApifyRunMode;
  apiToken?: string;
  actorId?: string;
  baseUrl: string;
  maxTotalChargeUsd?: number;
  budgetUsd?: number;
  allowedActors: string[];
  maxRunsPerCommand: number;
  maxItems: number;
  timeoutSecs: number;
  waitForFinishSecs: number;
  maxPolls: number;
  input: Record<string, unknown>;
};

function parseBoundedNumber(value: string | undefined, fallback: number, minimum: number, maximum: number): number {
  if (!value?.trim()) return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < minimum || parsed > maximum) {
    throw new Error(`Configuración Apify inválida: se esperaba un número entre ${minimum} y ${maximum}`);
  }
  return parsed;
}

function parseInput(value: string | undefined): Record<string, unknown> {
  if (!value?.trim()) return {};
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error("Configuración Apify inválida: APIFY_INPUT_JSON debe ser JSON válido");
  }
  const result = z.record(z.string(), z.unknown()).safeParse(parsed);
  if (!result.success) throw new Error("Configuración Apify inválida: APIFY_INPUT_JSON debe ser un objeto JSON");
  return result.data;
}

/** Reads the server-only Apify contract and requires an explicit spend cap before live use. */
export function getApifyConfig(environment: Record<string, string | undefined> = process.env): ApifyConfig {
  const runMode = runModeSchema.parse(environment.APIFY_RUN_MODE ?? "disabled");
  const baseUrl = environment.APIFY_BASE_URL?.trim() || defaultBaseUrl;
  const parsedBaseUrl = new URL(baseUrl);
  if (parsedBaseUrl.protocol !== "https:" || parsedBaseUrl.hostname !== allowedBaseUrlHost || parsedBaseUrl.port || parsedBaseUrl.pathname !== "/" || parsedBaseUrl.search || parsedBaseUrl.hash || parsedBaseUrl.username || parsedBaseUrl.password) throw new Error("Configuración Apify inválida: APIFY_BASE_URL debe ser exactamente https://api.apify.com");
  const baseConfig: ApifyConfig = {
    runMode,
    baseUrl: parsedBaseUrl.toString().replace(/\/$/, ""),
    maxItems: Math.floor(parseBoundedNumber(environment.APIFY_MAX_ITEMS, 25, 1, 1000)),
    timeoutSecs: Math.floor(parseBoundedNumber(environment.APIFY_TIMEOUT_SECS, 300, 1, 3600)),
    waitForFinishSecs: Math.floor(parseBoundedNumber(environment.APIFY_WAIT_FOR_FINISH_SECS, 60, 0, 60)),
    maxPolls: Math.floor(parseBoundedNumber(environment.APIFY_MAX_POLLS, 5, 0, 20)),
    allowedActors: (environment.APIFY_ALLOWED_ACTORS ?? "").split(",").map((actor) => actor.trim()).filter(Boolean),
    maxRunsPerCommand: Math.floor(parseBoundedNumber(environment.APIFY_MAX_RUNS_PER_COMMAND, 1, 1, 10)),
    input: parseInput(environment.APIFY_INPUT_JSON),
  };

  if (runMode !== "live") return baseConfig;

  const apiToken = environment.APIFY_API_TOKEN?.trim();
  const actorId = environment.APIFY_ACTOR_ID?.trim();
  const maxCharge = environment.APIFY_MAX_TOTAL_CHARGE_USD?.trim();
  const budget = environment.APIFY_BUDGET_USD?.trim();
  if (!apiToken || !actorId || !maxCharge || !budget) throw new Error("Apify live requiere token, actor, allowlist, tope por ejecución y presupuesto acumulado");
  if (!baseConfig.allowedActors.includes(actorId)) throw new Error("APIFY_ACTOR_ID no está incluido en APIFY_ALLOWED_ACTORS");

  return {
    ...baseConfig,
    apiToken,
    actorId,
    maxTotalChargeUsd: parseBoundedNumber(maxCharge, 0, Number.MIN_VALUE, 1000),
    budgetUsd: parseBoundedNumber(budget, 0, Number.MIN_VALUE, 100000),
  };
}
