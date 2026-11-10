import { z } from "zod";
import { getJobsWithOrigin } from "@/lib/jobs/repository";
import { filterJobs } from "@/lib/jobs/query";

const querySchema = z.object({ q: z.string().trim().max(100).default(""), source: z.string().trim().max(40).default(""), mode: z.enum(["", "Remoto", "Híbrido", "Presencial"]).default("") });

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = querySchema.safeParse({ q: url.searchParams.get("q") ?? "", source: url.searchParams.get("source") ?? "", mode: url.searchParams.get("mode") ?? "" });
  if (!parsed.success) return Response.json({ error: "Parámetros inválidos", issues: parsed.error.flatten() }, { status: 400 });
  const { q, source, mode } = parsed.data;
  const { jobs, origin } = await getJobsWithOrigin();
  const filtered = filterJobs(jobs, { query: q, source, mode });
  return Response.json({ jobs: filtered, count: filtered.length, origin });
}
