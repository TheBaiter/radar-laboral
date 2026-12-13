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
        "src/lib/jobs/project-path.ts",
        "src/lib/conventions.ts",
        "src/lib/logging.ts",
        "src/components/notifications.ts",
        "src/lib/jobs/batch.ts",
        "src/lib/jobs/source-registry.ts",
        "src/lib/jobs/verified-ats-boards.ts",
        "src/lib/jobs/query.ts",
        "src/lib/jobs/list-projection.ts",
        "src/lib/jobs/routes.ts",
        "src/lib/jobs/local-employer-sources.ts",
        "src/lib/jobs/repository.ts",
        "src/app/api/health/route.ts",
        "src/app/api/jobs/route.ts",
        "src/app/api/collections/run/route.ts",
      ],
      thresholds: { lines: 100, functions: 100, statements: 100, branches: 100 },
    },
  },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
});
