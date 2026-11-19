import { afterEach, describe, expect, it, vi } from "vitest";
import { getOnBoardConnector } from "./getonbrd";
import { himalayasConnector } from "./himalayas";
import { remotiveConnector } from "./remotive";
import { jobicyConnector } from "./jobicy";
import { remoteOkConnector } from "./remoteok";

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

    const result = await himalayasConnector.fetchJobs({ query: "backend", keywords: ["node"], locations: ["Argentina"], workModes: ["Remoto"], limit: 10 });

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      source: "himalayas", company: "ACME",
      url: "https://himalayas.app/apply/backend",
      salary: "USD 2000 - 3000 / monthly",
      description: "Build APIs", workMode: "Remoto",
    });
    expect(fetchMock.mock.calls[0][0]).toContain("country=AR");
    expect(fetchMock.mock.calls[0][0]).toContain("q=backend+node");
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
        { id: "job-12", attributes: { title: ".NET Backend", description: "<p>APIs en C#</p>", remote: true, countries: ["Argentina"], published_at: 1794227297, min_salary: 2800, max_salary: 3000, company: { data: { id: "equifax", type: "company", attributes: { name: "Equifax" } } } }, links: { public_url: "https://www.getonbrd.com/jobs/programacion/net-backend" } },
        { id: "job-13", attributes: { title: "Designer", company_name: "Equipo", description: "Figma", remote: false }, links: { public_url: "https://www.getonbrd.com/jobs/diseno/designer" } },
      ], meta: { total_pages: 1 },
    }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await getOnBoardConnector.fetchJobs({ query: "backend", limit: 10 });

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      source: "getonbrd", company: "Equifax",
      title: ".NET Backend", location: "Argentina",
      workMode: "Remoto", description: "APIs en C#",
      salary: "Moneda no informada 2800 - 3000 / periodo no informado",
    });
    expect(result[0].postedAt).not.toBe("1970-01-01T00:00:00.000Z");
    expect(fetchMock.mock.calls[0][0]).toContain("/categories/programming/jobs?");
  });

  it("TC-096 applies the requested limit and human attribution to Remotive", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(fakeJson({ jobs: [
      { id: 1, url: "https://remotive.com/remote-jobs/acme/backend", title: "Backend", company_name: "ACME", candidate_required_location: "Worldwide", salary: null, publication_date: "2026-11-10T00:00:00.000Z", description: "APIs", tags: [] },
      { id: 2, url: "https://remotive.com/remote-jobs/acme/frontend", title: "Frontend", company_name: "ACME", candidate_required_location: "Worldwide", salary: null, publication_date: "2026-11-09T00:00:00.000Z", description: "UI", tags: [] },
    ] })));
    const result = await remotiveConnector.fetchJobs({ limit: 1 });
    expect(result).toHaveLength(1);
    expect(result[0].sourceLabel).toBe("Remotive");
  });

  it("TC-097 applies the requested limit and human attribution to Jobicy", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(fakeJson({ jobs: [
      { id: 1, url: "https://jobicy.com/jobs/backend", jobTitle: "Backend", companyName: "ACME", jobGeo: "Remote", jobDescription: "APIs", jobIndustry: ["engineering"], pubDate: "2026-11-10T00:00:00.000Z", salaryMin: null, salaryMax: null, salaryCurrency: null, salaryPeriod: null },
      { id: 2, url: "https://jobicy.com/jobs/frontend", jobTitle: "Frontend", companyName: "ACME", jobGeo: "Remote", jobDescription: "UI", jobIndustry: ["engineering"], pubDate: "2026-11-09T00:00:00.000Z", salaryMin: null, salaryMax: null, salaryCurrency: null, salaryPeriod: null },
    ] })));
    const result = await jobicyConnector.fetchJobs({ limit: 1 });
    expect(result).toHaveLength(1);
    expect(result[0].sourceLabel).toBe("Jobicy");
  });

  it("TC-098 filters Remote OK locally and uses Worldwide for blank locations", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(fakeJson([
      { legal: true },
      { id: 1, url: "https://remoteok.com/remote-jobs/backend", position: "Backend", company: "ACME", location: "", description: "Backend APIs", tags: ["backend"], date: "2026-11-10T00:00:00.000Z" },
      { id: 2, url: "https://remoteok.com/remote-jobs/design", position: "Designer", company: "ACME", location: "", description: "Design", tags: ["design"], date: "2026-11-09T00:00:00.000Z" },
    ])));
    const result = await remoteOkConnector.fetchJobs({ query: "backend", limit: 10 });
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ sourceLabel: "Remote OK", location: "Worldwide" });
  });

  it("TC-213 keeps missing provider publication dates unknown", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(fakeJson([
      { legal: true },
      { id: 1, url: "https://remoteok.com/remote-jobs/unknown", position: "Backend", company: "ACME", location: "", description: "Backend APIs", tags: [], date: null },
    ])));
    await expect(remoteOkConnector.fetchJobs({ limit: 1 })).resolves.toMatchObject([{ postedAt: "1970-01-01T00:00:00.000Z" }]);

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(fakeJson({ jobs: [
      { id: 2, url: "https://remotive.com/remote-jobs/acme/unknown", title: "Backend", company_name: "ACME", candidate_required_location: "Worldwide", publication_date: null, description: "APIs", tags: [] },
    ] })));
    await expect(remotiveConnector.fetchJobs({ limit: 1 })).resolves.toMatchObject([{ postedAt: "1970-01-01T00:00:00.000Z" }]);

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(fakeJson({ jobs: [
      { id: 3, url: "https://jobicy.com/jobs/unknown", jobTitle: "Backend", companyName: "ACME", jobGeo: "Remote", jobDescription: "APIs", jobIndustry: ["engineering"], pubDate: "not-a-date" },
    ] })));
    await expect(jobicyConnector.fetchJobs({ limit: 1 })).resolves.toMatchObject([{ postedAt: "1970-01-01T00:00:00.000Z" }]);
  });
});
