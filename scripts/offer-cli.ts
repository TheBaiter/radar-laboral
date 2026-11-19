import {
  CatalogError, catalogErrorResponse, type CatalogErrorCode,
} from "../src/lib/jobs/offer-contract";
import {
  getExternalStatus, listSelectedOffers, reportExternalStatus, writeSelection,
} from "../src/lib/jobs/offer-repository";

type Action = "list" | "select" | "status" | "get";
const flags = new Set([
  "--id","--job-id","--selection-state","--expected-version","--idempotency-key",
  "--external-status","--evidence-source","--evidence-ref","--channel",
  "--attempt-id","--reason-code","--observed-at","--limit","--cursor","--json",
]);
function parseArgs(args: string[]) {
  const action = args[0] as Action;
  if (!["list", "select", "status", "get"].includes(action)) throw new CatalogError("INVALID_INPUT", "Comando no reconocido");
  const values: Record<string, string> = {};
  for (let i = 1; i < args.length; i++) {
    const name = args[i];
    if (!flags.has(name) || name in values) throw new CatalogError("INVALID_INPUT", "Parametro no reconocido o repetido");
    if (name === "--json") { values[name] = "true"; continue; }
    const value = args[++i];
    if (value === undefined || value.startsWith("--")) throw new CatalogError("INVALID_INPUT", "Falta un valor");
    values[name] = value;
  }
  return { action, values };
}
function strictAllowed(values: Record<string, string>, allowed: string[]) {
  const supported = new Set([...allowed, "--json"]);
  if (Object.keys(values).some((key) => !supported.has(key))) throw new CatalogError("INVALID_INPUT", "Parametro incompatible con el comando");
}
function required(values: Record<string, string>, key: string): string {
  if (!values[key]) throw new CatalogError("INVALID_INPUT", "Falta parametro obligatorio");
  return values[key];
}
function nonnegativeVersion(values: Record<string, string>): number {
  const input = required(values, "--expected-version");
  if (!/^(0|[1-9][0-9]*)$/.test(input)) throw new CatalogError("INVALID_INPUT", "Version invalida");
  const result = Number(input);
  if (!Number.isSafeInteger(result)) throw new CatalogError("INVALID_INPUT", "Version invalida");
  return result;
}
function optionalText(values: Record<string, string>, key: string) { return values[key] ?? null; }
function id(values: Record<string, string>): string {
  if (values["--id"] && values["--job-id"]) throw new CatalogError("INVALID_INPUT", "ID duplicado");
  return required(values, values["--id"] ? "--id" : "--job-id");
}
function safeErrorExit(code: CatalogErrorCode): number {
  return ({ INVALID_INPUT: 2, OFFER_NOT_FOUND: 3, CONFLICT: 4,
    PERSISTENCE_FAILURE: 5, PERSISTENCE_UNAVAILABLE: 6, CURSOR_INVALID: 7 })[code];
}
export async function runOfferCommand(args: string[]) {
  const { action, values } = parseArgs(args);
  if (action === "list") {
    strictAllowed(values, ["--selection-state","--limit","--cursor"]);
    if (values["--selection-state"] && values["--selection-state"] !== "selected") throw new CatalogError("INVALID_INPUT", "Solo se listan selecciones explicitas");
    const limit = values["--limit"] === undefined ? 50 : Number(values["--limit"]);
    return listSelectedOffers({ limit, cursor: values["--cursor"] });
  }
  if (action === "select") {
    strictAllowed(values, ["--job-id","--id","--selection-state","--expected-version","--idempotency-key"]);
    return writeSelection({
      jobId: id(values), selectionState: required(values,"--selection-state"),
      expectedVersion: nonnegativeVersion(values), idempotencyKey: required(values,"--idempotency-key"),
    });
  }
  if (action === "get") {
    strictAllowed(values, ["--job-id","--id"]);
    return getExternalStatus(id(values));
  }
  strictAllowed(values, ["--job-id","--id","--external-status","--channel","--attempt-id",
    "--evidence-source","--evidence-ref","--reason-code","--observed-at","--expected-version","--idempotency-key"]);
  return reportExternalStatus({
    jobId: id(values), externalStatus: required(values,"--external-status"),
    channel: optionalText(values,"--channel"), attemptId: optionalText(values,"--attempt-id"),
    evidenceSource: required(values,"--evidence-source"), evidenceRef: required(values,"--evidence-ref"),
    reasonCode: optionalText(values,"--reason-code"), observedAt: values["--observed-at"],
    expectedVersion: nonnegativeVersion(values), idempotencyKey: required(values,"--idempotency-key"),
  });
}

async function main() {
  try {
    const result = await runOfferCommand(process.argv.slice(2));
    process.stdout.write(JSON.stringify(result) + "\n");
  } catch (error) {
    const typed = error instanceof CatalogError ? error : new CatalogError("PERSISTENCE_FAILURE", "Error de persistencia");
    process.stdout.write(JSON.stringify(catalogErrorResponse(typed)) + "\n");
    process.exitCode = safeErrorExit(typed.code);
  }
}
if (process.argv[1] && /offer-cli\.[cm]?[jt]s$/.test(process.argv[1])) void main();
