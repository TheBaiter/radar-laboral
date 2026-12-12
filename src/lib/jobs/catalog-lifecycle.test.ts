import { describe, expect, it } from "vitest";
import { catalogStatus, mergeKnownFacts, nextCatalogTransition, unknownPublication } from "./catalog-lifecycle";
import type { Job } from "./types";

const now = new Date("2026-12-12T12:00:00Z");
const job: Job = {
  id: "manual-review:one", externalId: "one", source: "manual-review", sourceLabel: "Reviewed",
  title: "Example role", company: "Example Company", location: "Example City", workMode: "Presencial",
  salary: "1000 USD", postedAt: "2026-11-01T00:00:00.000Z", discoveredAt: "2026-12-01T00:00:00.000Z",
  url: "https://example.com/jobs/one", description: "Public summary", tags: ["Example"],
  isNew: false, isFixture: false,
};
const lifecycle = { firstSavedAt: "2026-12-01T00:00:00.000Z", lastVerifiedAt: "2026-12-01T00:00:00.000Z", expiresAt: null, closedAt: null };

describe("catalog lifecycle", () => {
  it("calculates the next local transition without changing the records", () => {
    const expiry = "2026-12-12T12:01:00.000Z";
    expect(nextCatalogTransition([{ ...job, lifecycle: { ...lifecycle, expiresAt: expiry } }], now)).toBe(Date.parse(expiry));
    expect(nextCatalogTransition([{ ...job, lifecycle: { ...lifecycle, closedAt: now.toISOString() } }], now)).toBeNull();
    expect(nextCatalogTransition([{ ...job, lifecycle: { ...lifecycle, firstSavedAt: now.toISOString() } }], now))
      .toBe(now.valueOf() + 7 * 86_400_000);
    expect(nextCatalogTransition([], now)).toBeNull();
  });

  it("uses evidence age, not publication age, and separates closure and expiry", () => {
    expect(catalogStatus(job, now)).toBe("active");
    expect(catalogStatus({ ...job, discoveredAt: "2026-11-12T12:00:00Z" }, now)).toBe("needs-review");
    expect(catalogStatus({ ...job, discoveredAt: unknownPublication }, now)).toBe("needs-review");
    expect(catalogStatus({ ...job, discoveredAt: "invalid" }, now)).toBe("needs-review");
    expect(catalogStatus({ ...job, discoveredAt: "2026-12-13T12:00:00Z" }, now)).toBe("needs-review");
    expect(catalogStatus({ ...job, lifecycle: { ...lifecycle, lastVerifiedAt: null } }, now)).toBe("needs-review");
    expect(catalogStatus({ ...job, lifecycle: { ...lifecycle, expiresAt: now.toISOString() } }, now)).toBe("expired");
    expect(catalogStatus({ ...job, lifecycle: { ...lifecycle, expiresAt: now.toISOString(), closedAt: now.toISOString() } }, now)).toBe("closed");
    expect(catalogStatus({ ...job, lifecycle: { ...lifecycle, expiresAt: "2026-12-13T00:00:00Z" } }, now)).toBe("active");
  });

  it("preserves the known facts and first observation when later input is incomplete", () => {
    const existing = { ...job, lifecycle };
    const incoming: Job = { ...job, id: "other", isNew: true, location: "No informado", workMode: "No informado",
      salary: null, postedAt: unknownPublication, discoveredAt: now.toISOString(), description: "", tags: [] };
    expect(mergeKnownFacts(existing, incoming)).toEqual(existing);
    expect(mergeKnownFacts({ ...job, discoveredAt: unknownPublication }, { ...job, title: "Updated" }))
      .toMatchObject({ discoveredAt: job.discoveredAt, title: "Updated" });
  });
});
