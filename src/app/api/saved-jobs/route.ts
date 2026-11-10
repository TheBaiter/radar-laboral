import { z } from "zod";
import { getSupabaseAdminClient, hasSupabaseAdminConfig } from "@/lib/supabase/admin";
import { logError } from "@/lib/logging";

const savedJobSchema = z.object({ jobId: z.string().trim().min(1).max(200), saved: z.boolean() });

export async function GET() {
  if (!hasSupabaseAdminConfig) return Response.json({ configured: false, ids: [] });
  const client = getSupabaseAdminClient();
  if (!client) return Response.json({ configured: false, ids: [] });
  const { data, error } = await client.from("saved_jobs").select("job_id").eq("status", "saved");
  if (error) {
    logError("api.saved_jobs_read_failed", error);
    return Response.json({ error: "No se pudieron leer los guardados" }, { status: 503 });
  }
  return Response.json({ configured: true, ids: (data ?? []).map((row) => String(row.job_id)) });
}

export async function PUT(request: Request) {
  if (!hasSupabaseAdminConfig) return Response.json({ error: "Supabase no está configurado" }, { status: 503 });
  const client = getSupabaseAdminClient();
  if (!client) return Response.json({ error: "Supabase no está configurado" }, { status: 503 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "El cuerpo debe ser JSON válido" }, { status: 400 });
  }
  const parsed = savedJobSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Guardado inválido", issues: parsed.error.flatten() }, { status: 400 });
  const { jobId, saved } = parsed.data;
  const result = saved
    ? await client.from("saved_jobs").upsert({ job_id: jobId, status: "saved", updated_at: new Date().toISOString() }, { onConflict: "job_id" })
    : await client.from("saved_jobs").delete().eq("job_id", jobId);
  if (result.error) {
    logError("api.saved_jobs_write_failed", result.error);
    return Response.json({ error: "No se pudo actualizar el guardado" }, { status: 503 });
  }
  return Response.json({ configured: true, jobId, saved });
}
