import { z } from "zod";
import { getJobsWithOrigin } from "@/lib/jobs/repository";
import { feedPage } from "@/lib/jobs/list-projection";
import { workModeSchema } from "@/lib/jobs/types";
import { filterJobs } from "@/lib/jobs/query";

const querySchema = z.object({
  q: z.string().trim().max(100).default(""),
  source: z.string().trim().max(253).default(""),
  mode: z.union([z.literal(""), workModeSchema]).default(""),
  offset: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().nonnegative()).optional(),
  fresh: z.enum(["1", "0"]).optional(),
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return Response.json({ error: "Parámetros inválidos", issues: parsed.error.flatten() }, { status: 400 });
  const { q, source, mode, offset, fresh } = parsed.data;
  const { jobs, origin } = await getJobsWithOrigin({ archiveOnly: url.searchParams.get("view") === "archive" });
  const id = url.searchParams.get("id");
  const filtered = filterJobs(id === null ? jobs : jobs.filter(job => job.id === id), { query: q, source, mode, isNew: fresh === "1" || undefined });
  const page = offset === undefined ? { jobs: filtered, count: filtered.length } : feedPage(filtered, offset);
  return Response.json({ ...page, origin }, { status: origin === "fallback" ? 503 : 200 });
}
