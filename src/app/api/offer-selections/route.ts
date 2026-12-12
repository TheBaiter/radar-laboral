import { CatalogError, catalogErrorResponse } from "@/lib/jobs/offer-contract";
import { listSelectedMarkers, writeSelection } from "@/lib/jobs/offer-repository";

function localRequest(request: Request): boolean {
  const target = new URL(request.url);
  const localHosts = ["localhost", "127.0.0.1", "::1", "[::1]"];
  if (!localHosts.includes(target.hostname)) return false;
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (!localHosts.includes(originUrl.hostname) || originUrl.protocol !== target.protocol || originUrl.port !== target.port) return false;
    } catch { return false; }
  }
  const fetchSite = request.headers.get("sec-fetch-site");
  return !fetchSite || fetchSite === "same-origin" || fetchSite === "none";
}
function errorResponse(error: unknown) {
  const detail = catalogErrorResponse(error);
  const status = error instanceof CatalogError ? ({
    INVALID_INPUT: 400, OFFER_NOT_FOUND: 404, CONFLICT: 409,
    PERSISTENCE_UNAVAILABLE: 503, PERSISTENCE_FAILURE: 503, CURSOR_INVALID: 400,
  } as const)[error.code] : 503;
  return Response.json(detail, { status });
}

/** Local-only read of explicit selections, not saved/review markers. */
export async function GET(request: Request) {
  if (!localRequest(request)) return Response.json({ error: "Origen no permitido" }, { status: 403 });
  try {
    if (process.env.RADAR_DATA_MODE === "demo") return Response.json({ version: 1, origin: "demo", items: [] });
    const items = await listSelectedMarkers(true);
    return Response.json({ version: 1, origin: "local", items }, { headers: { "cache-control": "no-store" } });
  } catch (error) { return errorResponse(error); }
}

/** Explicit user selection only; never sends an application or touches CV/email. */
export async function PUT(request: Request) {
  if (process.env.RADAR_DATA_MODE === "demo") return Response.json({ error: "Modo de ejemplo" }, { status: 403 });
  if (!localRequest(request)) return Response.json({ error: "Origen no permitido" }, { status: 403 });
  if (!(request.headers.get("content-type") ?? "").startsWith("application/json")) {
    return Response.json({ error: "Se requiere JSON" }, { status: 415 });
  }
  try {
    let body: unknown;
    try { body = await request.json(); }
    catch { return Response.json(catalogErrorResponse(new CatalogError("INVALID_INPUT", "JSON invalido")), { status: 400 }); }
    const receipt = await writeSelection(body, true);
    return Response.json(receipt, { headers: { "cache-control": "no-store" } });
  } catch (error) { return errorResponse(error); }
}
