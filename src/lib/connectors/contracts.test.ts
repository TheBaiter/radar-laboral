import { afterEach, describe, expect, it, vi } from "vitest";
import { asWorkMode, createNormalizedJob, fetchJson } from "./contracts";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("contrato común de conectores", () => {
  it("normaliza modalidad con un valor seguro", () => {
    expect(asWorkMode("Hybrid / Remote")).toBe("Híbrido");
    expect(asWorkMode("HÍBRIDO")).toBe("Híbrido");
    expect(asWorkMode("on-site")).toBe("Presencial");
    expect(asWorkMode("onsite")).toBe("Presencial");
    expect(asWorkMode("presencial")).toBe("Presencial");
    expect(asWorkMode("Argentina")).toBe("Remoto");
    expect(asWorkMode(null)).toBe("Remoto");
    expect(asWorkMode(undefined)).toBe("Remoto");
  });

  it("limpia descripción y completa metadatos de descubrimiento", () => {
    const job = createNormalizedJob({ externalId: "1", source: "test", title: "Role", company: "Company", location: "Remote", salary: null, postedAt: "2026-11-09T00:00:00.000Z", url: "https://example.com/job/1", tags: [], description: "<p>Text</p>" });
    expect(job.description).toBe("Text");
    expect(job.discoveredAt).toBeTruthy();
    expect(job.sourceLabel).toBe("test");
  });

  it("preserva la modalidad explicita y consulta JSON valido", async () => {
    const job = createNormalizedJob({ externalId: "2", source: "test", title: "Role", company: "Company", location: "Remote", salary: null, postedAt: "2026-11-09T00:00:00.000Z", url: "https://example.com/job/2", tags: [], description: "Plain", workMode: "Presencial" });
    expect(job.workMode).toBe("Presencial");

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ ok: true })));
    await expect(fetchJson("https://example.com/jobs")).resolves.toEqual({ ok: true });
    expect(fetch).toHaveBeenCalledWith("https://example.com/jobs", expect.objectContaining({ cache: "no-store" }));
  });

  it("expone un error legible cuando el proveedor responde con fallo HTTP", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("down", { status: 503 })));
    await expect(fetchJson("https://example.com/jobs")).rejects.toThrow("HTTP 503 al consultar example.com");
  });
});
