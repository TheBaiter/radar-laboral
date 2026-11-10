import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { createNormalizedJob } from "../src/lib/connectors/contracts";
import { hasSupabaseAdminConfig, persistJobs } from "../src/lib/supabase/admin";
import { logError, logEvent } from "../src/lib/logging";

/**
 * Explicit destructive scope: only two uniquely named verification sources and
 * the synthetic job created by this command are removed. No user job is touched.
 * This is never part of build, tests, normal collection, or startup.
 */
async function main() {
  if (!hasSupabaseAdminConfig) throw new Error("Configure la instancia Supabase local antes de ejecutar verify:supabase");
  const token = randomUUID();
  const canonicalUrl = `https://example.org/radar-verify/${token}`;
  const slugA = `radar-verify-a-${token}`;
  const slugB = `radar-verify-b-${token}`;
  const now = new Date().toISOString();
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const assessment = {
    status: "needs_review" as const,
    score: null,
    reasons: ["Las tecnologias citadas coinciden con el perfil de prueba"],
    concerns: [],
    unknowns: ["Elegibilidad regional sin confirmar"],
    assessedAt: now,
    profileVersion: "integration-fixture",
  };
  const common = {
    title: "Radar verification job", company: "Synthetic Fixture",
    location: "Argentina", workMode: "Remoto" as const,
    salary: null, postedAt: now, url: canonicalUrl,
    tags: ["TypeScript"], description: "This is a controlled database fixture.",
  };
  const first = createNormalizedJob({ ...common, source: slugA, externalId: "A" });
  const second = { ...createNormalizedJob({ ...common, source: slugB, externalId: "B" }), evaluation: assessment };

  try {
    await persistJobs([first, second]);
    await persistJobs([first, second]);
    const { data: rows, error: jobsError } = await client.from("jobs")
      .select("id,evaluation").eq("canonical_url", canonicalUrl);
    if (jobsError || !rows || rows.length !== 1) {
      throw jobsError ?? new Error(`Se esperaban 1 oferta y hay ${rows?.length ?? 0}`);
    }
    const { data: links, error: linksError } = await client.from("job_sources")
      .select("source_id,external_id").eq("job_id", rows[0].id);
    if (linksError || !links || links.length !== 2) {
      throw linksError ?? new Error(`Se esperaban 2 procedencias y hay ${links?.length ?? 0}`);
    }
    if (rows[0].evaluation?.status !== "needs_review") {
      throw new Error("La evaluación revisada no se guardó correctamente");
    }

    process.env.RADAR_DATA_MODE = "supabase";
    const { getJobsWithOrigin } = await import("../src/lib/jobs/repository");
    const projection = await getJobsWithOrigin();
    if (projection.origin !== "supabase" || !projection.jobs.some((job) => job.url === canonicalUrl)) {
      throw new Error("La capa de lectura de Next.js no puede encontrar la oferta guardada");
    }
    logEvent("info", "verify.supabase.ok", { jobs: rows.length, sourceLinks: links.length, reviewed: true, readOrigin: projection.origin });
  } finally {
    const { error: cleanupJobError } = await client.from("jobs").delete().eq("canonical_url", canonicalUrl);
    const { error: cleanupSourcesError } = await client.from("sources").delete().in("slug", [slugA, slugB]);
    if (cleanupJobError || cleanupSourcesError) {
      logError("verify.supabase.cleanup_failed", cleanupJobError ?? cleanupSourcesError);
      process.exitCode = 1;
    }
  }
}

main().catch((error) => { logError("verify.supabase.failed", error); process.exitCode = 1; });
