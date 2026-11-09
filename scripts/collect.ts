import { connectors } from "../src/lib/connectors";
import { dedupeJobs } from "../src/lib/jobs/normalize";
import { hasSupabaseAdminConfig, persistJobs } from "../src/lib/supabase/admin";
import type { Job } from "../src/lib/jobs/types";
import { logError, logEvent } from "../src/lib/logging";

async function main() {
  const startedAt = Date.now();
  const results = await Promise.allSettled(connectors.map((connector) => connector.fetchJobs({ limit: 25 })));
  const jobs: Job[] = [];
  results.forEach((result, index) => {
    const connector = connectors[index];
    if (result.status === "fulfilled") jobs.push(...result.value.map((job) => ({ ...job, id: `${job.source}:${job.externalId}`, isFixture: false })) as Job[]);
    else logError("collect.connector_failed", result.reason, { connector: connector.id });
  });
  const unique = dedupeJobs(jobs);
  const persistence = hasSupabaseAdminConfig ? await persistJobs(unique) : { insertedOrUpdated: 0 };
  logEvent("info", "collect.completed", { connectors: connectors.length, received: jobs.length, unique: unique.length, persisted: persistence.insertedOrUpdated, durationMs: Date.now() - startedAt });
  if (!hasSupabaseAdminConfig) logEvent("warn", "collect.persistence_skipped", { reason: "missing_supabase_service_role_key" });
}

main().catch((error) => { logError("collect.failed", error); process.exitCode = 1; });
