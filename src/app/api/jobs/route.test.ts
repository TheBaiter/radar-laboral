import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

beforeEach(() => vi.stubEnv("RADAR_LOCAL_DATA_FILE", "data/local/jobs.test-missing.json"));
afterEach(() => vi.unstubAllEnvs());

async function readJobs(url: string) {
  const response = await GET(new Request(url));
  return { response, body: await response.json() };
}

describe("GET /api/jobs", () => {
  it("TC-011 filters by query, source, and work mode", async () => {
    const byText = await readJobs("http://localhost/api/jobs?q=React");
    expect(byText.response.status).toBe(200);
    expect(byText.body.count).toBe(2);

    const bySource = await readJobs("http://localhost/api/jobs?source=Jobicy");
    expect(bySource.body.count).toBe(2);
    expect(bySource.body.jobs.every((job: { source: string }) => job.source === "jobicy")).toBe(true);

    const byMode = await readJobs("http://localhost/api/jobs?mode=Remoto");
    expect(byMode.body.count).toBeGreaterThan(0);
    expect(byMode.body.jobs.every((job: { workMode: string }) => job.workMode === "Remoto")).toBe(true);
  });

  it("TC-012 returns the full demo snapshot without filters", async () => {
    const result = await readJobs("http://localhost/api/jobs");
    expect(result.response.status).toBe(200);
    expect(result.body.count).toBe(5);
  });

  it("TC-013 rejects query parameters outside the contract", async () => {
    const result = await readJobs(`http://localhost/api/jobs?q=${"x".repeat(101)}`);
    expect(result.response.status).toBe(400);
    expect(result.body.error).toBe("Parámetros inválidos");
  });
});
