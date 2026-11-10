import { getJobsWithOrigin } from "@/lib/jobs/repository";

export async function GET() {
  const { origin } = await getJobsWithOrigin();
  return Response.json({ ok: true, service: "radar-laboral", dataOrigin: origin, checkedAt: new Date().toISOString() });
}
