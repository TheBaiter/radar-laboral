import { describe, expect, it } from "vitest";
import { jobCatalogPath, jobDetailIdCandidates, jobDetailPath } from "./routes";

describe("job detail routes", () => {
  it("TC-226 encodes provider IDs as one dynamic route segment", () => {
    expect(jobDetailPath("himalayas:https://himalayas.app/jobs/backend"))
      .toBe("/jobs/himalayas%3Ahttps%3A%2F%2Fhimalayas.app%2Fjobs%2Fbackend");
  });

  it("reconstructs URL IDs split by a catch-all route", () => {
    expect(jobDetailIdCandidates(["himalayas:https:", "himalayas.app", "jobs", "backend"]))
      .toContain("himalayas:https://himalayas.app/jobs/backend");
  });

  it("builds stable shareable URLs for catalog views", () => {
    expect(jobCatalogPath("all")).toBe("/jobs");
    expect(jobCatalogPath("technical")).toBe("/jobs?view=technical");
    expect(jobCatalogPath("saved")).toBe("/jobs?view=saved");
  });
});
