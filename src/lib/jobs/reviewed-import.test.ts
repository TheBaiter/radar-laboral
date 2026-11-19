import { describe, expect, it } from "vitest";
import { prepareReviewedOffers } from "./reviewed-import";

const reviewedAt = "2026-11-19T17:30:00.000Z";
const now = new Date("2026-11-19T17:31:00.000Z");
const first = { url: "https://example.com/careers/123?utm_source=search#details", title: "Backend .NET", company: "Example Company" };
const input = (offers: unknown[]) => ({ version: 1, kind: "human-reviewed-offers", reviewedAt, offers });

describe("reviewed-offer import, without website or browser access", () => {
  it("TC-200 creates a conservative collected batch without inferring missing data", () => {
    const result = prepareReviewedOffers(input([first]), now);
    expect(result).toMatchObject({ received: 1, unique: 1, duplicates: 0, sourceHosts: ["example.com"], reviewedAt });
    expect(result.jobs).toHaveLength(1);
    expect(result.jobs[0]).toMatchObject({
      source: "manual-review", title: "Backend .NET", company: "Example Company",
      location: "No informado", workMode: "No informado", salary: null,
      postedAt: "1970-01-01T00:00:00.000Z", description: "", isFixture: false, isNew: false,
      url: "https://example.com/careers/123",
    });
    expect(result.jobs[0].externalId).toMatch(/^[0-9a-f]{64}$/);
  });

  it("TC-201 deduplicates tracking variants and stable identity across review runs", () => {
    const duplicate = { ...first, url: "https://example.com/careers/123?fbclid=ignored" };
    const result = prepareReviewedOffers(input([first, duplicate]), now);
    expect(result).toMatchObject({ received: 2, unique: 1, duplicates: 1 });
    const later = prepareReviewedOffers({ ...input([duplicate]), reviewedAt: "2026-11-19T17:40:00Z" }, new Date("2026-11-19T17:42:00Z"));
    expect(later.jobs[0].externalId).toBe(result.jobs[0].externalId);
  });

  it("TC-202 accepts only explicit publication dates, not the review timestamp", () => {
    const result = prepareReviewedOffers(input([{
      ...first, workMode: "Remoto", location: "Argentina",
      postedAt: "2026-11-12T11:00:00Z", tags: ["TypeScript"],
    }]), now);
    expect(result.jobs[0]).toMatchObject({
      postedAt: "2026-11-12T11:00:00.000Z", discoveredAt: reviewedAt,
      workMode: "Remoto", location: "Argentina", tags: ["TypeScript"],
    });
  });

  it("TC-203 rejects arbitrary private content, unapproved imports and fabricated sources", () => {
    expect(() => prepareReviewedOffers({ ...input([first]), resume: "private" }, now)).toThrow();
    expect(() => prepareReviewedOffers(input([{ ...first, description: "Copied job posting" }]), now)).toThrow();
    expect(() => prepareReviewedOffers(input([{ ...first, applicantEmail: "someone@example.com" }]), now)).toThrow();
    expect(() => prepareReviewedOffers({ ...input([first]), kind: "scraped-postings" }, now)).toThrow();
    expect(() => prepareReviewedOffers({ ...input([first]), mode: "agent-processed" }, now)).toThrow();
  });

  it("TC-204 rejects unsafe URLs without contacting them", () => {
    for (const url of ["http://example.com/jobs/1", "file:///etc/passwd", "https://user:pass@example.com/jobs/1", "https://localhost/jobs/1", "https://127.0.0.1/jobs/1", "https://internal.local/jobs/1", "https://example.com/jobs/1?access_token=secret", "https://example.com/jobs/1?api_key=secret", "javascript:alert(1)"]) {
      expect(() => prepareReviewedOffers(input([{ ...first, url }]), now)).toThrow();
    }
  });

  it("TC-205 rejects blank metadata, invalid modes and oversized batches", () => {
    expect(() => prepareReviewedOffers(input([{ ...first, title: "" }]), now)).toThrow();
    expect(() => prepareReviewedOffers(input([{ ...first, company: "" }]), now)).toThrow();
    expect(() => prepareReviewedOffers(input([{ ...first, workMode: "Full remote" }]), now)).toThrow();
    expect(() => prepareReviewedOffers(input(Array.from({ length: 51 }, () => first)), now)).toThrow();
    expect(() => prepareReviewedOffers(input([]), now)).toThrow();
  });

  it("TC-206 rejects a future review timestamp and a publication date after review", () => {
    expect(() => prepareReviewedOffers({ ...input([first]), reviewedAt: "2026-11-20T12:00:00Z" }, now)).toThrow("futuro");
    expect(() => prepareReviewedOffers(input([{ ...first, postedAt: "2026-11-20T12:00:00Z" }]), now)).toThrow("posterior");
  });

  it("TC-207 preserves multiple original domains and does not claim provider API provenance", () => {
    const result = prepareReviewedOffers(input([
      first,
      { url: "https://jobs.example.org/opening/44", title: "Software Developer", company: "Another Example" },
    ]), now);
    expect(result.sourceHosts).toEqual(["example.com", "jobs.example.org"]);
    expect(result.jobs.every((job) => job.source === "manual-review" && job.sourceLabel.includes("manual"))).toBe(true);
  });
});
