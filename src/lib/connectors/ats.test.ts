import { afterEach, describe, expect, it, vi } from "vitest";
import { createAtsConnectors } from "./ats";
import { parseAtsBoardReferences } from "../jobs/search-contract";

afterEach(() => vi.unstubAllGlobals());
const json = (value: unknown) => new Response(JSON.stringify(value), { headers: { "content-type": "application/json" } });

describe("ATS public boards (no live HTTP)", () => {
  it("TC-170 parses only fixed-provider board slugs and blocks arbitrary URLs", () => {
    expect(parseAtsBoardReferences(["greenhouse:acme", "lever-eu:team_1", "ashby:Name-2"])).toHaveLength(3);
    expect(parseAtsBoardReferences(["verified:gitlab", "verified:asana"])).toEqual([
      { source: "greenhouse", board: "gitlab" },
      { source: "greenhouse", board: "asana" },
    ]);
    expect(() => parseAtsBoardReferences(["https://evil.test"])).toThrow();
    expect(() => parseAtsBoardReferences(["greenhouse:../../admin"])).toThrow();
    expect(() => parseAtsBoardReferences(["linkedin:company"])).toThrow();
    expect(() => parseAtsBoardReferences(["ashby:"])).toThrow();
    expect(parseAtsBoardReferences(["lever:team", "lever:team"])).toHaveLength(1);
    expect(() => parseAtsBoardReferences(Array.from({ length: 21 }, (_, index) => `lever:team-${index}`))).toThrow("Maximo 20 tableros");
  });

  it("TC-171 normalizes Greenhouse and uses the public board name", async () => {
    const fetcher = vi.fn(async (input: URL) => String(input).includes("?content=true")
      ? json({ jobs: [{ id: 7, title: "Backend C#", absolute_url: "https://boards.greenhouse.io/acme/jobs/7", location: { name: "Remote Argentina" }, content: "<p>PostgreSQL</p>", updated_at: "2026-11-10T00:00:00Z" }] })
      : json({ name: "Acme Software" }));
    vi.stubGlobal("fetch", fetcher);
    const [connector] = createAtsConnectors([{ source: "greenhouse", board: "acme" }]);
    const jobs = await connector.fetchJobs({ query: "Backend", keywords: ["PostgreSQL"], locations: ["Argentina"], workModes: ["Remoto"], limit: 5 });
    expect(jobs).toMatchObject([{ source: "greenhouse", externalId: "acme:7", company: "Acme Software", workMode: "Remoto", isNew: false }]);
    expect(jobs[0].description).not.toContain("<p>");
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(String(fetcher.mock.calls[0][0])).toContain("boards-api.greenhouse.io/v1/boards/acme/jobs?content=true");
  });

  it("TC-172 maps Lever global/EU boards with stable provenance and local filters", async () => {
    const fetcher = vi.fn(async (input: URL) => {
      void input;
      return json([{ id: "id-1", text: "TypeScript Engineer", hostedUrl: "https://jobs.lever.co/team/id-1", descriptionPlain: "Node.js", categories: { location: "Remote Argentina", team: "Platform" }, createdAt: 1750000000000 }]);
    });
    vi.stubGlobal("fetch", fetcher);
    const [connector] = createAtsConnectors([{ source: "lever", board: "team", region: "eu" }]);
    const jobs = await connector.fetchJobs({ locations: ["Argentina"], keywords: ["Node.js"], workModes: ["Remoto"] });
    expect(jobs[0]).toMatchObject({ source: "lever", externalId: "team:eu:id-1", title: "TypeScript Engineer" });
    expect(String(fetcher.mock.calls[0][0])).toContain("api.eu.lever.co");
    expect(await connector.fetchJobs({ locations: ["Japan"] })).toEqual([]);
  });

  it("TC-173 maps listed Ashby posts and published compensation only", async () => {
    const fetcher = vi.fn(async (input: URL) => {
      void input;
      return json({ jobs: [
        { id: "j1", title: "Software Developer", location: "Argentina", isRemote: true, isListed: true, jobUrl: "https://jobs.ashbyhq.com/team/j1", compensation: { compensationTierSummary: "USD 100k" } },
        { id: "j2", title: "Unlisted", jobUrl: "https://jobs.ashbyhq.com/team/j2", isListed: false },
      ] });
    });
    vi.stubGlobal("fetch", fetcher);
    const [connector] = createAtsConnectors([{ source: "ashby", board: "team" }]);
    const jobs = await connector.fetchJobs({ workModes: ["Remoto"] });
    expect(jobs).toHaveLength(1);
    expect(jobs[0]).toMatchObject({ source: "ashby", externalId: "team:j1", salary: "USD 100k" });
    expect(String(fetcher.mock.calls[0][0])).toContain("includeCompensation=true");
  });

  it("TC-184 retries Ashby without optional compensation when a board rejects it", async () => {
    let calls = 0;
    const fetcher = vi.fn(async (input: URL) => {
      void input;
      calls += 1;
      return calls === 1
        ? new Response("Not found", { status: 404, headers: { "content-type": "application/json" } })
        : json({ jobs: [{ id: "j1", title: "Platform Engineer", jobUrl: "https://jobs.ashbyhq.com/cursor/j1", isListed: true, workplaceType: "Remote" }] });
    });
    vi.stubGlobal("fetch", fetcher);
    const [connector] = createAtsConnectors([{ source: "ashby", board: "cursor" }]);
    const jobs = await connector.fetchJobs({ limit: 1 });
    expect(jobs).toMatchObject([{ source: "ashby", title: "Platform Engineer", salary: null }]);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(String(fetcher.mock.calls[1][0])).toBe("https://api.ashbyhq.com/posting-api/job-board/cursor");
  });

  it("TC-174 rejects response redirects and malformed payloads without writing jobs", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 302, headers: { location: "https://example.com" } })));
    const [connector] = createAtsConnectors([{ source: "lever", board: "team" }]);
    await expect(connector.fetchJobs()).rejects.toThrow();
  });

  it("TC-175 refuses oversized API responses and arbitrary HTTP payload types", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { headers: { "content-type": "application/json", "content-length": "5000000" } })));
    const [connector] = createAtsConnectors([{ source: "ashby", board: "team" }]);
    await expect(connector.fetchJobs()).rejects.toThrow("limite de bytes");
  });
});
