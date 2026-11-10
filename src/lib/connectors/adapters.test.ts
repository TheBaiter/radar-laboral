import { afterEach, describe, expect, it, vi } from "vitest";
import { jobicyConnector } from "./jobicy";
import { remoteOkConnector } from "./remoteok";
import { remotiveConnector } from "./remotive";

function jsonResponse(body: unknown, ok = true): Response {
  return { ok, status: ok ? 200 : 503, json: vi.fn().mockResolvedValue(body) } as unknown as Response;
}

function batch(value: Awaited<ReturnType<typeof remotiveConnector.fetchJobs>>) {
  if (Array.isArray(value)) throw new Error("El adapter debe devolver métricas de lote");
  return value;
}

afterEach(() => vi.unstubAllGlobals());

describe("provider adapters", () => {
  it("TC-064 normalizes Remotive responses and ignores malformed items", async () => {
    const firstJob = {
      id: 1,
      url: "https://example.com/1",
      title: "React Engineer",
      company_name: "Example",
      candidate_required_location: null,
      salary: "USD 100k",
      publication_date: "2026-11-09T00:00:00.000Z",
      description: "<p>Build UI</p>",
      tags: ["React"],
    };
    const secondJob = {
      id: 3,
      url: "https://example.com/3",
      title: "Platform Engineer",
      company_name: "Example",
      candidate_required_location: "LATAM",
      salary: null,
      publication_date: "2026-11-08T00:00:00.000Z",
      description: null,
      tags: null,
    };
    const invalidDateJob = { ...secondJob, id: 4, publication_date: "not-a-date" };
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse({ jobs: [firstJob, { id: 2 }, invalidDateJob] }))
      .mockResolvedValueOnce(jsonResponse({ jobs: [secondJob] }))
      .mockResolvedValueOnce(jsonResponse({ jobs: [] }));
    vi.stubGlobal("fetch", fetchMock);

    const jobs = batch(await remotiveConnector.fetchJobs({ query: "React", limit: 10 }));

    expect(jobs.jobs).toHaveLength(1);
    expect(jobs.jobs[0]).toMatchObject({ externalId: "1", source: "remotive", sourceLabel: "Remotive", description: "Build UI", location: "Worldwide" });
    expect(jobs).toMatchObject({ received: 3, invalid: 2 });
    expect(String(fetchMock.mock.calls[0][0])).toContain("search=React");
    await expect(remotiveConnector.fetchJobs({ limit: 10 })).resolves.toMatchObject({ jobs: [{ externalId: "3" }], received: 1, invalid: 0 });
    await expect(remotiveConnector.fetchJobs()).resolves.toMatchObject({ jobs: [], received: 0, invalid: 0 });
  });

  it("TC-065 normalizes Jobicy salary ranges and applies the capped request", async () => {
    const firstJob = {
      id: "j-1",
      url: "https://example.com/j-1",
      jobTitle: "Backend Engineer",
      companyName: "Example",
      jobGeo: null,
      jobDescription: "Services",
      jobIndustry: ["Node.js"],
      pubDate: "2026-11-09T00:00:00.000Z",
      salaryMin: 80,
      salaryMax: 120,
      salaryCurrency: "USD",
      salaryPeriod: "year",
    };
    const secondJob = {
      id: "j-2",
      url: "https://example.com/j-2",
      jobTitle: "QA Engineer",
      companyName: "Example",
      jobGeo: "Argentina",
      jobDescription: null,
      jobIndustry: null,
      pubDate: "2026-11-08T00:00:00.000Z",
      salaryMin: null,
      salaryMax: 90,
      salaryCurrency: null,
      salaryPeriod: null,
    };
    const thirdJob = { ...firstJob, id: "j-3", jobTitle: "Platform Engineer", jobGeo: "LATAM", jobDescription: "Platform", jobIndustry: [], salaryMin: 80, salaryMax: null };
    const fourthJob = { ...firstJob, id: "j-4", jobTitle: "Intern", jobGeo: "LATAM", jobDescription: "Learn", jobIndustry: [], salaryMin: null, salaryMax: null, salaryCurrency: null, salaryPeriod: null };
    const invalidDateJob = { ...firstJob, id: "j-invalid", pubDate: "not-a-date" };
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse({ jobs: [firstJob, {}, invalidDateJob] }))
      .mockResolvedValueOnce(jsonResponse({ jobs: [secondJob, thirdJob, fourthJob] }))
      .mockResolvedValueOnce(jsonResponse({ jobs: [] }));
    vi.stubGlobal("fetch", fetchMock);

    const jobs = batch(await jobicyConnector.fetchJobs({ query: "Node", limit: 500 }));

    expect(jobs.jobs[0]).toMatchObject({ externalId: "j-1", sourceLabel: "Jobicy", salary: "USD 80 — 120 / year", location: "Remote" });
    expect(jobs).toMatchObject({ received: 3, invalid: 2 });
    expect(String(fetchMock.mock.calls[0][0])).toContain("count=100");
    expect(String(fetchMock.mock.calls[0][0])).toContain("tag=Node");
    await expect(jobicyConnector.fetchJobs({ limit: 10 })).resolves.toMatchObject({ jobs: [{ externalId: "j-2", location: "Argentina", salary: "— 90 /" }, { externalId: "j-3", salary: "USD 80 / year" }, { externalId: "j-4", salary: null }], received: 3, invalid: 0 });
    await expect(jobicyConnector.fetchJobs()).resolves.toMatchObject({ jobs: [], received: 0, invalid: 0 });
  });

  it("TC-066 skips the Remote OK legal header and incomplete rows", async () => {
    const firstJob = { id: 1, url: "https://example.com/r-1", position: "Full Stack Engineer", company: "Example", location: null, description: "Build APIs", tags: ["React"], date: "2026-11-09T00:00:00.000Z", salary_min: 90, salary_max: null };
    const secondJob = { id: 3, url: "https://example.com/r-3", position: "Frontend Engineer", company: "Example", location: "LATAM", description: null, tags: null, date: null, salary_min: null, salary_max: null };
    const thirdJob = { id: 4, url: "https://example.com/r-4", position: "Senior Engineer", company: "Example", location: "Remote", description: "Lead", tags: [], date: "2026-11-07T00:00:00.000Z", salary_min: 90, salary_max: 100 };
    const fourthJob = { id: 5, url: "https://example.com/r-5", position: "Contract Engineer", company: "Example", location: "Remote", description: "Contract", tags: [], date: "2026-11-06T00:00:00.000Z", salary_min: null, salary_max: 100 };
    const invalidDateJob = { ...firstJob, id: 6, date: "not-a-date" };
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse([{ legal: true }, firstJob, invalidDateJob, { id: 2, position: "Missing URL", company: "Example" }, { id: "bad" }]))
      .mockResolvedValueOnce(jsonResponse([secondJob, thirdJob, fourthJob]))
      .mockResolvedValueOnce(jsonResponse({ invalid: true }));
    vi.stubGlobal("fetch", fetchMock);

    const jobs = batch(await remoteOkConnector.fetchJobs({ limit: 5 }));

    expect(jobs.jobs).toHaveLength(1);
    expect(jobs.jobs[0]).toMatchObject({ externalId: "1", sourceLabel: "Remote OK", salary: "USD 90", location: "Worldwide" });
    expect(jobs).toMatchObject({ received: 4, invalid: 3 });
    await expect(remoteOkConnector.fetchJobs()).resolves.toMatchObject({ jobs: [{ externalId: "3", location: "LATAM", salary: null, description: "" }, { externalId: "4", salary: "USD 90 — 100", location: "Remote" }, { externalId: "5", salary: "USD  — 100", location: "Remote" }], received: 3, invalid: 0 });
    await expect(remoteOkConnector.fetchJobs()).rejects.toThrow("formato inesperado");
    fetchMock.mockResolvedValueOnce(jsonResponse([{ id: "bad" }]));
    await expect(remoteOkConnector.fetchJobs()).resolves.toMatchObject({ jobs: [], received: 1, invalid: 1 });
  });
});
