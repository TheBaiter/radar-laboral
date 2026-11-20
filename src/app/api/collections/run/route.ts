import { z } from "zod";
import { logError } from "@/lib/logging";
import { parseSearchCriteria } from "@/lib/jobs/search-contract";
import { runParsedManualCollection } from "@/lib/jobs/manual-runner";

const runRequestSchema = z.record(z.string(), z.unknown());

function hasSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin;
}

function resultSummary(result: { jobs: unknown[]; received: number; valid: number; invalid: number; duplicates: number; failures: unknown[] }) {
  return {
    jobs: result.jobs,
    received: result.received,
    valid: result.valid,
    invalid: result.invalid,
    duplicates: result.duplicates,
    failures: result.failures,
  };
}

function blockedMessage(unsupportedFilters: readonly string[]): string {
  if (unsupportedFilters.length > 0) {
    const labels: Record<string, string> = { keywords: "palabras clave", locations: "ubicaciones", workModes: "modalidades" };
    return `La búsqueda no se ejecutó porque las fuentes seleccionadas no aplican exactamente estos filtros: ${unsupportedFilters.map((filter) => labels[filter] ?? filter).join(", ")}.`;
  }
  return "La búsqueda no se ejecutó porque no hay una fuente habilitada para la combinación elegida.";
}

/** Starts one explicit catalog collection without exposing shell execution to HTTP. */
export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return Response.json({ error: "Origen no permitido" }, { status: 403 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "El cuerpo debe ser JSON válido" }, { status: 400 });
  }
  if (!runRequestSchema.safeParse(body).success) return Response.json({ error: "La configuración debe ser un objeto JSON" }, { status: 400 });

  let criteria;
  try {
    criteria = parseSearchCriteria(body);
  } catch (error) {
    return Response.json({ error: String(error) }, { status: 400 });
  }

  try {
    const outcome = await runParsedManualCollection(criteria);
    if (outcome.kind === "persistence-unavailable") {
      return Response.json({ status: "persistence-unavailable", origin: outcome.origin, error: "No hay un archivo local disponible; la UI no inicia una recopilación descartable." }, { status: 503 });
    }
    if (outcome.kind === "duplicate") {
      return Response.json({ status: "duplicate", origin: outcome.origin, error: "Ya hay una recopilación idéntica en curso." }, { status: 409 });
    }
    if (outcome.kind === "blocked") {
      return Response.json({ status: "blocked", origin: outcome.origin, error: blockedMessage(outcome.plan.unsupportedFilters), plan: outcome.plan, result: resultSummary(outcome.result) }, { status: 422 });
    }
    return Response.json({ status: "completed", origin: outcome.origin, plan: outcome.plan, persistedCount: outcome.persistedCount, recordedRuns: outcome.recordedRuns, result: resultSummary(outcome.result) });
  } catch (error) {
    logError("api.collections_run_failed", error);
    return Response.json({ status: "failed", error: "No se pudo completar la recopilación; revisá el historial técnico." }, { status: 503 });
  }
}
