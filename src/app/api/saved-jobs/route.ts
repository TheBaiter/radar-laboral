import { z } from "zod";
import { listSavedJobIds, writeSavedJob } from "@/lib/jobs/local-store";
import { logError } from "@/lib/logging";

const savedJobSchema = z.object({ jobId: z.string().trim().min(1).max(200), saved: z.boolean() });

export async function GET() {
  if (process.env.RADAR_DATA_MODE === "demo") return Response.json({ configured: false, origin: "demo", ids: [] });
  try {
    return Response.json({ configured: true, origin: "local", ids: await listSavedJobIds() });
  } catch (error) {
    logError("api.saved_jobs_read_failed", error);
    return Response.json({ error: "No se pudieron leer los guardados" }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  if (process.env.RADAR_DATA_MODE === "demo") return Response.json({ error: "Modo de ejemplo" }, { status: 403 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "El cuerpo debe ser JSON válido" }, { status: 400 });
  }
  const parsed = savedJobSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Guardado inválido", issues: parsed.error.flatten() }, { status: 400 });
  const { jobId, saved } = parsed.data;
  try {
    const written = await writeSavedJob(jobId, saved);
    if (!written) return Response.json({ error: "La oferta no pertenece al catálogo local" }, { status: 404 });
  } catch (error) {
    logError("api.saved_jobs_write_failed", error);
    return Response.json({ error: "No se pudo actualizar el guardado" }, { status: 503 });
  }
  return Response.json({ configured: true, origin: "local", jobId, saved });
}
