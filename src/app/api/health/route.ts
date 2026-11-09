import { getDataOrigin } from "@/lib/jobs/repository";

export function GET() {
  return Response.json({ ok: true, service: "radar-laboral", dataOrigin: getDataOrigin(), checkedAt: new Date().toISOString() });
}
