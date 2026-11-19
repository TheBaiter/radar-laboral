import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { createNormalizedJob, UNKNOWN_PUBLICATION_DATE } from "../src/lib/connectors/contracts";
import { hasSupabaseAdminConfig, persistJobs } from "../src/lib/supabase/admin";
import { logError, logEvent } from "../src/lib/logging";

/**
 * Verifies the catalog persistence boundary with synthetic, removable records.
 * It proves cross-source URL dedupe, concurrent manual retry reconciliation, and
 * the Next.js repository projection without creating an evaluation, profile,
 * application, or external side effect.
 */
async function main() {
  if (!hasSupabaseAdminConfig) throw new Error("Configure la instancia Supabase local antes de ejecutar verify:supabase");
  const token = randomUUID();
  const canonicalUrl = `https://example.org/radar-verify/${token}`;
  const concurrentUrl = `https://example.org/radar-verify/concurrent/${token}`;
  const unknownPublicationUrl = `https://example.org/radar-verify/unknown-publication/${token}`;
  const slugA = `radar-verify-a-${token}`;
  const slugB = `radar-verify-b-${token}`;
  const now = new Date().toISOString();
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const common = {
    title: "Radar verification job", company: "Synthetic Fixture",
    location: "Argentina", workMode: "Remoto" as const,
    salary: null, postedAt: now, url: canonicalUrl,
    tags: ["TypeScript"], description: "This is a controlled catalog fixture.",
  };
  const firstUrl = `${canonicalUrl}?utm_source=source-a`;
  const secondUrl = `${canonicalUrl}?utm_source=source-b`;
  const first = createNormalizedJob({ ...common, source: slugA, externalId: "A", url: firstUrl });
  const second = createNormalizedJob({ ...common, source: slugB, externalId: "B", url: secondUrl });
  const concurrent = createNormalizedJob({ ...common, source: "remotive", sourceLabel: "Remotive", externalId: `concurrent-${token}`, url: concurrentUrl });
  const unknownPublication = createNormalizedJob({ ...common, source: slugA, externalId: "unknown-publication", url: unknownPublicationUrl, postedAt: UNKNOWN_PUBLICATION_DATE });
  const knownPublication = createNormalizedJob({ ...common, source: slugA, externalId: "unknown-publication", url: unknownPublicationUrl, postedAt: "2026-11-10T00:00:00.000Z" });

  try {
    await Promise.all([persistJobs([first]), persistJobs([second])]);
    await persistJobs([first, second]);
    const { data: rows, error: jobsError } = await client.from("jobs")
      .select("id,canonical_url").eq("canonical_url", canonicalUrl);
    if (jobsError || !rows || rows.length !== 1) {
      throw jobsError ?? new Error(`Se esperaban 1 oferta y hay ${rows?.length ?? 0}`);
    }
    const { data: links, error: linksError } = await client.from("job_sources")
      .select("source_id,external_id,source_url").eq("job_id", rows[0].id);
    const sourceUrls = new Set((links ?? []).map((link) => link.source_url));
    if (linksError || !links || links.length !== 2 || !sourceUrls.has(firstUrl) || !sourceUrls.has(secondUrl)) {
      throw linksError ?? new Error(`Se esperaban 2 procedencias y hay ${links?.length ?? 0}`);
    }

    await Promise.all([persistJobs([concurrent]), persistJobs([concurrent])]);
    const { data: concurrentRows, error: concurrentJobsError } = await client.from("jobs")
      .select("id,canonical_url").eq("canonical_url", concurrentUrl);
    if (concurrentJobsError || !concurrentRows || concurrentRows.length !== 1) {
      throw concurrentJobsError ?? new Error(`La ingesta concurrente dejó ${concurrentRows?.length ?? 0} ofertas`);
    }

    await persistJobs([unknownPublication]);
    const { data: unknownRows, error: unknownPublicationError } = await client.from("jobs")
      .select("published_at,discovered_at").eq("canonical_url", unknownPublicationUrl);
    if (unknownPublicationError || !unknownRows || unknownRows.length !== 1 || unknownRows[0].published_at !== null || typeof unknownRows[0].discovered_at !== "string") {
      throw unknownPublicationError ?? new Error("La fecha de publicacion desconocida no se conservo como NULL");
    }
    await persistJobs([knownPublication, unknownPublication]);
    const { data: preservedRows, error: preservedPublicationError } = await client.from("jobs")
      .select("published_at").eq("canonical_url", unknownPublicationUrl);
    const preservedPublishedAt = typeof preservedRows?.[0]?.published_at === "string" ? new Date(preservedRows[0].published_at).toISOString() : null;
    if (preservedPublicationError || !preservedRows || preservedRows.length !== 1 || preservedPublishedAt !== new Date(knownPublication.postedAt).toISOString()) {
      throw preservedPublicationError ?? new Error("Una reimportacion sin fecha borro una fecha publicada conocida");
    }
    const { data: concurrentLinks, error: concurrentLinksError } = await client.from("job_sources")
      .select("source_id,external_id,source_url").eq("job_id", concurrentRows[0].id);
    if (concurrentLinksError || !concurrentLinks || concurrentLinks.length !== 1 || typeof concurrentLinks[0]?.source_url !== "string") {
      throw concurrentLinksError ?? new Error(`La ingesta concurrente dejó ${concurrentLinks?.length ?? 0} procedencias`);
    }

    process.env.RADAR_DATA_MODE = "supabase";
    const { getJobsWithOrigin } = await import("../src/lib/jobs/repository");
    const projection = await getJobsWithOrigin();
    if (projection.origin !== "supabase" || !projection.jobs.some((job) => job.url === canonicalUrl)) {
      throw new Error("La capa de lectura de Next.js no puede encontrar la oferta guardada");
    }
    logEvent("info", "verify.supabase.ok", { jobs: rows.length, sourceLinks: links.length, concurrentJobs: concurrentRows.length, concurrentSourceLinks: concurrentLinks.length, unknownPublication: true, readOrigin: projection.origin });
  } finally {
    const { error: cleanupJobError } = await client.from("jobs").delete().in("canonical_url", [canonicalUrl, concurrentUrl, unknownPublicationUrl]);
    const { error: cleanupSourcesError } = await client.from("sources").delete().in("slug", [slugA, slugB]);
    if (cleanupJobError || cleanupSourcesError) {
      logError("verify.supabase.cleanup_failed", cleanupJobError ?? cleanupSourcesError);
      process.exitCode = 1;
    }
  }
}

try {
  await main();
} catch (error) {
  logError("verify.supabase.failed", error);
  process.exit(1);
}
