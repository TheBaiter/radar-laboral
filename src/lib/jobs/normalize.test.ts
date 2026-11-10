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
  });

  it("TC-003 deduplicates jobs by provider identity and canonical URL", () => {
    const duplicate = { ...fixtureJobs[0], title: "Mismo puesto actualizado" };
    const sameUrlDifferentIdentity = { ...fixtureJobs[1], source: "otro-proveedor", externalId: "different-id", url: fixtureJobs[0].url };
    const jobs = dedupeJobs([fixtureJobs[0], duplicate, fixtureJobs[1]]);
    expect(jobs).toHaveLength(2);
    expect(jobKey(fixtureJobs[0])).toBe(jobKey(duplicate));
    expect(jobKey({ ...fixtureJobs[0], externalId: "" })).toContain("remotive:");
    expect(dedupeJobs([])).toEqual([]);
    expect(dedupeJobs([fixtureJobs[0], sameUrlDifferentIdentity])).toHaveLength(1);
  });
});
