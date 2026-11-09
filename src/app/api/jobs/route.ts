import { z } from "zod";
import { getJobs } from "@/lib/jobs/repository";

const querySchema = z.object({ q: z.string().trim().max(100).default(""), source: z.string().trim().max(40).default(""), mode: z.enum(["", "Remoto", "Híbrido", "Presencial"]).default("") });

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = querySchema.safeParse({ q: url.searchParams.get("q") ?? "", source: url.searchParams.get("source") ?? "", mode: url.searchParams.get("mode") ?? "" });
  if (!parsed.success) return Response.json({ error: "Parámetros inválidos", issues: parsed.error.flatten() }, { status: 400 });
  const { q, source, mode } = parsed.data;
  const jobs = await getJobs();
  const filtered = jobs.filter((job) => {
    const haystack = `${job.title} ${job.company} ${job.location} ${job.tags.join(" ")}`.toLowerCase();
    return (!q || haystack.includes(q.toLowerCase())) && (!source || job.source === source || job.sourceLabel === source) && (!mode || job.workMode === mode);
  });
  return Response.json({ jobs: filtered, count: filtered.length });
}
