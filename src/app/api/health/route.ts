import { getJobsWithOrigin } from "@/lib/jobs/repository";

export async function GET() {
  const { origin } = await getJobsWithOrigin();
  return Response.json({ ok: origin !== "fallback", service: "radar-laboral", dataOrigin: origin, checkedAt: new Date().toISOString() }, { status: origin === "fallback" ? 503 : 200 });
}
