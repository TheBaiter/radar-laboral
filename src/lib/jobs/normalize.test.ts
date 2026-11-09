import { describe, expect, it } from "vitest";
import { canonicalizeUrl, dedupeJobs, jobKey, normalizeText, stripHtml } from "./normalize";
import { fixtureJobs } from "./fixtures";

describe("normalización de ofertas", () => {
  it("compacta espacios y remueve HTML de descripciones", () => {
    expect(normalizeText("  Backend   Engineer ")).toBe("Backend Engineer");
    expect(stripHtml("<p>API&nbsp;robusta</p>")).toBe("API robusta");
    expect(normalizeText(null)).toBe("");
    expect(normalizeText(undefined)).toBe("");
    expect(stripHtml(null)).toBe("");
  });

  it("quita hash y slash final de URLs canónicas", () => {
    expect(canonicalizeUrl("https://example.com/job/#apply")).toBe("https://example.com/job");
    expect(canonicalizeUrl("not a url")).toBe("not a url");
  });

  it("deduplica por proveedor e identificador externo", () => {
    const duplicate = { ...fixtureJobs[0], title: "Mismo puesto actualizado" };
    const jobs = dedupeJobs([fixtureJobs[0], duplicate, fixtureJobs[1]]);
    expect(jobs).toHaveLength(2);
    expect(jobKey(fixtureJobs[0])).toBe(jobKey(duplicate));
    expect(jobKey({ ...fixtureJobs[0], externalId: "" })).toContain("remotive:");
    expect(dedupeJobs([])).toEqual([]);
  });
});
