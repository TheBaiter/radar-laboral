import { afterEach, describe, expect, it, vi } from "vitest";
import { asPublicationDate, asWorkMode, ConnectorHttpError, createNormalizedJob, fetchJson, UNKNOWN_PUBLICATION_DATE } from "./contracts";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("contrato común de conectores", () => {
  it("TC-006 maps work modes to safe values", () => {
    expect(asWorkMode("Hybrid / Remote")).toBe("Híbrido");
    expect(asWorkMode("HÍBRIDO")).toBe("Híbrido");
    expect(asWorkMode("on-site")).toBe("Presencial");
    expect(asWorkMode("onsite")).toBe("Presencial");
    expect(asWorkMode("presencial")).toBe("Presencial");
    expect(asWorkMode("Remote - Worldwide")).toBe("Remoto");
    expect(asWorkMode("Argentina")).toBe("No informado");
    expect(asWorkMode(null)).toBe("No informado");
    expect(asWorkMode(undefined)).toBe("No informado");
  });

  it("TC-013 keeps missing and invalid publication dates unknown", () => {
    expect(asPublicationDate("2026-11-09T00:00:00Z")).toBe("2026-11-09T00:00:00.000Z");
    expect(asPublicationDate(null)).toBe(UNKNOWN_PUBLICATION_DATE);
    expect(asPublicationDate(undefined)).toBe(UNKNOWN_PUBLICATION_DATE);
    expect(asPublicationDate(" ")).toBe(UNKNOWN_PUBLICATION_DATE);
    expect(asPublicationDate("not-a-date")).toBe(UNKNOWN_PUBLICATION_DATE);
  });

  it("TC-007 creates a normalized job with safe metadata", () => {
    const job = createNormalizedJob({ externalId: "1", source: "test", title: "Role", company: "Company", location: "Remote", salary: null, postedAt: "2026-11-09T00:00:00.000Z", url: "https://example.com/job/1", tags: [], description: "<p>Text</p>" });
    expect(job.description).toBe("Text");
    expect(job.discoveredAt).toBeTruthy();
    expect(job.sourceLabel).toBe("test");
  });

  it("TC-008 preserves explicit mode and accepts JSON responses", async () => {
    const job = createNormalizedJob({ externalId: "2", source: "test", title: "Role", company: "Company", location: "Remote", salary: null, postedAt: "2026-11-09T00:00:00.000Z", url: "https://example.com/job/2", tags: [], description: "Plain", workMode: "Presencial" });
    expect(job.workMode).toBe("Presencial");

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ ok: true })));
    await expect(fetchJson("https://example.com/jobs")).resolves.toEqual({ ok: true });
    expect(fetch).toHaveBeenCalledWith("https://example.com/jobs", expect.objectContaining({ cache: "no-store" }));
  });

  it("TC-009 reports a readable provider HTTP error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("down", { status: 503, headers: { "retry-after": "30" } })));
    await expect(fetchJson("https://example.com/jobs")).rejects.toBeInstanceOf(ConnectorHttpError);
    await expect(fetchJson("https://example.com/jobs")).rejects.toMatchObject({ status: 503, hostname: "example.com", retryAfter: "30" });
  });
});
