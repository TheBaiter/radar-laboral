import { afterEach, describe, expect, it, vi } from "vitest";
import { getOnBoardConnector } from "./getonbrd";
import { himalayasConnector } from "./himalayas";

afterEach(() => vi.unstubAllGlobals());

function fakeJson(data: unknown): Response {
  return { ok: true, status: 200, json: vi.fn().mockResolvedValue(data) } as unknown as Response;
}

describe("official public job APIs", () => {
  it("TC-083 searches Himalayas for Argentina and preserves the original application link", async () => {
    const expires = Math.floor(Date.now() / 1000) + 86_400;
    const fetchMock = vi.fn().mockResolvedValue(fakeJson({ jobs: [{
      guid: "https://himalayas.app/companies/acme/jobs/backend",
      title: "Backend Developer", companyName: "ACME",
      applicationLink: "https://himalayas.app/apply/backend",
      locationRestrictions: ["Argentina", "Chile"],
      categories: ["Software Development"],
      description: "<p>Build APIs</p>",
      currency: "USD", minSalary: 2000, maxSalary: 3000,
      salaryPeriod: "monthly", pubDate: 1790000000, expiryDate: expires,
    }] }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await himalayasConnector.fetchJobs({ query: "backend", limit: 10 });

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      source: "himalayas", company: "ACME",
      url: "https://himalayas.app/apply/backend",
      salary: "USD 2000 - 3000 / monthly",
      description: "Build APIs", workMode: "Remoto",
      evaluation: null,
    });
    expect(fetchMock.mock.calls[0][0]).toContain("country=AR");
    expect(fetchMock.mock.calls[0][0]).toContain("q=backend");
  });

  it("TC-084 skips expired and malformed Himalayas records", async () => {
    const fetchMock = vi.fn().mockResolvedValue(fakeJson({ jobs: [
      { guid: "not-url", title: "Invalid" },
      { guid: "https://himalayas.app/companies/acme/jobs/old", title: "Old",
        companyName: "ACME", applicationLink: "https://himalayas.app/apply/old",
        expiryDate: 1000000000 },
    ] }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await himalayasConnector.fetchJobs({ limit: 2 })).toEqual([]);
  });

  it("TC-085 reads Get on Board public JSON and filters locally by query", async () => {
    const fetchMock = vi.fn().mockResolvedValue(fakeJson({
      data: [
        { id: "job-12", attributes: { title: ".NET Backend", company_name: "Equipo", description: "<p>APIs en C#</p>", remote: true, countries: ["Argentina"] }, links: { public_url: "https://www.getonbrd.com/jobs/programacion/net-backend" } },
        { id: "job-13", attributes: { title: "Designer", company_name: "Equipo", description: "Figma", remote: false }, links: { public_url: "https://www.getonbrd.com/jobs/diseno/designer" } },
      ], meta: { total_pages: 1 },
    }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await getOnBoardConnector.fetchJobs({ query: "backend", limit: 10 });

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      source: "getonbrd", company: "Equipo",
      title: ".NET Backend", location: "Argentina",
      workMode: "Remoto", description: "APIs en C#",
    });
    expect(fetchMock.mock.calls[0][0]).toContain("/categories/programming/jobs?");
  });
});
