import { getApifyUsageSummary } from "../src/lib/apify/usage";
import { logEvent } from "../src/lib/logging";

async function main() {
  logEvent("info", "apify.usage_summary", await getApifyUsageSummary());
}

main().catch((error) => {
  logEvent("error", "apify.usage_summary_failed", { error: error instanceof Error ? error.message : String(error) });
  process.exitCode = 1;
});
