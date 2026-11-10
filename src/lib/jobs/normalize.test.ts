import { describe, expect, it } from "vitest";
import { canonicalizeUrl, dedupeJobs, jobKey, normalizeText, stripHtml } from "./normalize";
import { fixtureJobs } from "./fixtures";

describe("normalización de ofertas", () => {
  it("TC-001 normalizes whitespace, HTML, and null values", () => {
    expect(normalizeText("  Backend   Engineer ")).toBe("Backend Engineer");
    expect(stripHtml("<p>API&nbsp;robusta</p>")).toBe("API robusta");
    expect(normalizeText(null)).toBe("");
    expect(normalizeText(undefined)).toBe("");
    expect(stripHtml(null)).toBe("");
  });

  it("TC-002 canonicalizes URLs and safely preserves invalid input", () => {
    expect(canonicalizeUrl("https://example.com/job/#apply")).toBe("https://example.com/job");
    expect(canonicalizeUrl("not a url")).toBe("not a url");
    expect(canonicalizeUrl("https://example.com/job/?utm_source=google&role=backend&fbclid=123#apply")).toBe("https://example.com/job?role=backend");
    expect(canonicalizeUrl("https://example.com/job?b=2&a=1")).toBe("https://example.com/job?a=1&b=2");
  });

  it("TC-003 deduplicates jobs by provider and external identity", () => {
    const duplicate = { ...fixtureJobs[0], title: "Mismo puesto actualizado" };
    const jobs = dedupeJobs([fixtureJobs[0], duplicate, fixtureJobs[1]]);
    expect(jobs).toHaveLength(2);
    expect(jobKey(fixtureJobs[0])).toBe(jobKey(duplicate));
    expect(jobKey({ ...fixtureJobs[0], externalId: "" })).toContain("remotive:");
    expect(dedupeJobs([])).toEqual([]);
  });
});
