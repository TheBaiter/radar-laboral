import { describe, expect, it } from "vitest";
import { GET } from "./route";

async function readJobs(url: string) {
  const response = await GET(new Request(url));
  return { response, body: await response.json() };
}

describe("GET /api/jobs", () => {
  it("filtra por texto, fuente y modalidad", async () => {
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

  it("devuelve el snapshot completo sin filtros", async () => {
    const result = await readJobs("http://localhost/api/jobs");
    expect(result.response.status).toBe(200);
    expect(result.body.count).toBe(5);
  });

  it("rechaza parametros fuera del contrato", async () => {
    const result = await readJobs(`http://localhost/api/jobs?q=${"x".repeat(101)}`);
    expect(result.response.status).toBe(400);
    expect(result.body.error).toBe("Parámetros inválidos");
  });
});
