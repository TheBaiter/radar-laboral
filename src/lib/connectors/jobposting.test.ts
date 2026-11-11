import { describe, expect, it } from "vitest";
import { assertAllowedJobUrl, parseJobPostingHtml, readJobPostingHtml } from "./jobposting";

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
      tags: ["C#", "SQL"],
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

  it("TC-105 accepts common array and scalar JobPosting variants", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "JobPosting",
      title: "Data Engineer",
      hiringOrganization: [{ "@type": "Organization", name: "Array Corp" }],
      applicantLocationRequirements: [{ name: "Argentina" }, { name: "Chile" }],
      baseSalary: { currency: "USD", value: "150000", unitText: "YEAR" },
      url: "https://jobs.example.com/data-engineer",
    })}</script>`;

    expect(parseJobPostingHtml(html, "https://jobs.example.com/data-engineer")[0]).toMatchObject({
      company: "Array Corp", location: "Argentina; Chile", salary: "USD 150000 / YEAR",
    });
  });

  it("TC-091 refuses unapproved domains and private/local IP targets", () => {
    expect(assertAllowedJobUrl("https://careers.example.com/jobs/1", ["careers.example.com"]).hostname).toBe("careers.example.com");
    expect(() => assertAllowedJobUrl("https://other.example.com/job", ["careers.example.com"])).toThrow("Fuente no autorizada");
    expect(() => assertAllowedJobUrl("https://127.0.0.1/job", ["127.0.0.1"])).toThrow("Fuente no autorizada");
    expect(() => assertAllowedJobUrl("http://careers.example.com/job", ["careers.example.com"])).toThrow("Fuente no autorizada");
    expect(() => assertAllowedJobUrl("https://user:pass@careers.example.com/job", ["careers.example.com"])).toThrow("Fuente no autorizada");
  });

  it("TC-106 bounds streamed HTML before collecting the full response", async () => {
    let cancelled = false;
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(600_000));
        controller.enqueue(new Uint8Array(500_001));
      },
      cancel() { cancelled = true; },
    });
    await expect(readJobPostingHtml(new Response(stream))).rejects.toThrow("HTML demasiado grande");
    expect(cancelled).toBe(true);
    await expect(readJobPostingHtml(new Response("<html>ok</html>"))).resolves.toBe("<html>ok</html>");
    await expect(readJobPostingHtml(new Response(null))).resolves.toBe("");
  });
});
