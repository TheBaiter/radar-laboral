import { describe, expect, it } from "vitest";
import { assertAllowedJobUrl, parseJobPostingHtml } from "./jobposting";

describe("manual allowlisted JobPosting HTML", () => {
  it("TC-089 parses schema.org JobPosting in a graph, without running JavaScript", () => {
    const html = `<html><script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [{
        "@type": "JobPosting",
        title: "Backend Developer",
        description: "<p>APIs y .NET</p>",
        datePosted: "2026-11-09",
        hiringOrganization: { "@type": "Organization", name: "Empresa Demo" },
        jobLocationType: "TELECOMMUTE",
        applicantLocationRequirements: { "@type": "Country", name: "Argentina" },
        baseSalary: { currency: "ARS", value: { minValue: 2000000, maxValue: 2500000, unitText: "MONTH" } },
        skills: ["C#", "SQL"],
        url: "https://careers.example.com/jobs/backend?utm_source=google",
      }],
    })}</script></html>`;
    const result = parseJobPostingHtml(html, "https://careers.example.com/jobs/backend");
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      source: "web:careers.example.com",
      title: "Backend Developer", company: "Empresa Demo", workMode: "Remoto",
      location: "Argentina", salary: "ARS 2000000 - 2500000 / MONTH",
      description: "APIs y .NET",
      tags: ["C#", "SQL"], evaluation: null,
    });
  });

  it("TC-090 skips malformed JSON, duplicate postings and invalid companies", () => {
    const posting = JSON.stringify({ "@type": "JobPosting", title: "Developer",
      hiringOrganization: { name: "Test Co" }, url: "https://careers.example.com/job/1" });
    const html = `<script type="application/ld+json">{invalid</script>
      <script type="application/ld+json">${posting}</script>
      <script type="application/ld+json">${posting}</script>
      <script type="application/ld+json">{"@type":"JobPosting","title":"No company"}</script>`;
    const result = parseJobPostingHtml(html, "https://careers.example.com/job/1");
    expect(result).toHaveLength(1);
    expect(parseJobPostingHtml(html, "javascript:alert(1)")).toEqual([]);
  });

  it("TC-091 refuses unapproved domains and private/local IP targets", () => {
    expect(assertAllowedJobUrl("https://careers.example.com/jobs/1", ["careers.example.com"]).hostname).toBe("careers.example.com");
    expect(() => assertAllowedJobUrl("https://other.example.com/job", ["careers.example.com"])).toThrow("Fuente no autorizada");
    expect(() => assertAllowedJobUrl("https://127.0.0.1/job", ["127.0.0.1"])).toThrow("Fuente no autorizada");
    expect(() => assertAllowedJobUrl("http://careers.example.com/job", ["careers.example.com"])).toThrow("Fuente no autorizada");
    expect(() => assertAllowedJobUrl("https://user:pass@careers.example.com/job", ["careers.example.com"])).toThrow("Fuente no autorizada");
  });
});
