import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary"],
      reportsDirectory: "./coverage",
      include: [
        "src/lib/jobs/normalize.ts",
        "src/lib/conventions.ts",
        "src/lib/logging.ts",
        "src/components/notifications.ts",
        "src/lib/connectors/contracts.ts",
        "src/lib/jobs/batch.ts",
        "src/lib/jobs/collection.ts",
        "src/lib/jobs/collection-command.ts",
        "src/lib/jobs/collection-service.ts",
        "src/lib/jobs/search-catalog.ts",
        "src/lib/jobs/search-contract.ts",
        "src/lib/jobs/query.ts",
        "src/lib/jobs/repository.ts",
        "src/lib/connectors/remotive.ts",
        "src/lib/connectors/jobicy.ts",
        "src/lib/connectors/remoteok.ts",
        "src/app/api/health/route.ts",
        "src/app/api/jobs/route.ts",
        "src/lib/apify/config.ts",
        "src/lib/apify/usage.ts",
        "src/lib/apify/client.ts",
        "src/lib/apify/readiness.ts",
        "src/lib/connectors/apify.ts",
        "src/lib/connectors/index.ts",
      ],
      thresholds: { lines: 100, functions: 100, statements: 100, branches: 100 },
    },
  },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
});
