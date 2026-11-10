import { afterEach, describe, expect, it, vi } from "vitest";
import { asWorkMode, ConnectorHttpError, createNormalizedJob, fetchJson, tryCreateNormalizedJob } from "./contracts";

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

  it("TC-007 creates a normalized job with safe metadata", () => {
    const job = createNormalizedJob({ externalId: " 1 ", source: " test ", title: " Role ", company: " Company ", location: " Remote ", salary: " ", postedAt: "2026-11-09T00:00:00.000Z", url: "https://example.com/job/1", tags: [" React ", ""], description: "<p>Text</p>" });
    expect(job.description).toBe("Text");
    expect(job.discoveredAt).toBeTruthy();
    expect(job.sourceLabel).toBe("test");
    expect(createNormalizedJob({ externalId: "5", source: "remoteok", sourceLabel: "Remote OK", title: "Role", company: "Company", location: "Remote", salary: null, postedAt: "2026-11-09T00:00:00.000Z", url: "https://example.com/job/5", tags: [], description: "Plain" }).sourceLabel).toBe("Remote OK");
    expect(job.title).toBe("Role");
    expect(job.salary).toBeNull();
    expect(job.tags).toEqual(["React"]);
    expect(createNormalizedJob({ externalId: "4", source: "test", title: "Role", company: "Company", location: "Remote", salary: null, postedAt: "2026-11-08T21:47:58", url: "https://example.com/job/4", tags: [], description: "Plain" }).postedAt).toBe("2026-11-08T21:47:58.000Z");
    expect(createNormalizedJob({ externalId: "3", source: "test", title: "Role", company: "Company", location: "   ", salary: null, postedAt: "2026-11-09T00:00:00.000Z", url: "https://example.com/job/3", tags: [], description: "Plain" }).location).toBe("No informado");
    expect(() => createNormalizedJob({ externalId: "2", source: "test", title: "Role", company: "Company", location: "Remote", salary: null, postedAt: "not-a-date", url: "https://example.com/job/2", tags: [], description: "Plain" })).toThrow();
    expect(tryCreateNormalizedJob({ externalId: "2", source: "test", title: "Role", company: "Company", location: "Remote", salary: null, postedAt: "not-a-date", url: "https://example.com/job/2", tags: [], description: "Plain" })).toBeNull();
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
