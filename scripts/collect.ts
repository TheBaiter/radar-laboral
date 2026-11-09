import { connectors } from "../src/lib/connectors";
import { dedupeJobs } from "../src/lib/jobs/normalize";
import { hasSupabaseAdminConfig, persistJobs } from "../src/lib/supabase/admin";
import type { Job } from "../src/lib/jobs/types";

async function main() {
  const startedAt = Date.now();
  const results = await Promise.allSettled(connectors.map((connector) => connector.fetchJobs({ limit: 25 })));
  const jobs: Job[] = [];
  results.forEach((result, index) => {
    const connector = connectors[index];
    if (result.status === "fulfilled") jobs.push(...result.value.map((job) => ({ ...job, id: `${job.source}:${job.externalId}`, isFixture: false })) as Job[]);
    else console.error(`[${connector.id}] ${result.reason instanceof Error ? result.reason.message : "Error desconocido"}`);
  });
  const unique = dedupeJobs(jobs);
  const persistence = hasSupabaseAdminConfig ? await persistJobs(unique) : { insertedOrUpdated: 0 };
  console.log(JSON.stringify({ connectors: connectors.length, received: jobs.length, unique: unique.length, persisted: persistence.insertedOrUpdated, durationMs: Date.now() - startedAt }, null, 2));
  if (!hasSupabaseAdminConfig) console.log("Persistencia omitida: falta SUPABASE_SERVICE_ROLE_KEY; no se escribieron credenciales ni datos fuera del proyecto.");
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
