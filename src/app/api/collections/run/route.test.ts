import { beforeEach, describe, expect, it, vi } from "vitest";
import { runParsedManualCollection } from "@/lib/jobs/manual-runner";
import { parseSearchCriteria } from "@/lib/jobs/search-contract";
import { POST } from "./route";

vi.mock("@/lib/jobs/manual-runner", () => ({ runParsedManualCollection: vi.fn() }));

const mockedRun = vi.mocked(runParsedManualCollection);

const result = { jobs: [], received: 0, valid: 0, invalid: 0, duplicates: 0, failures: [], connectorStats: [] };
const plan = { criteria: parseSearchCriteria({ version: 1 }), connectors: [], skippedSources: [], unavailableMethods: [], unsupportedFilters: [], state: "ready" as const };

function request(body: string): Request {
  return new Request("http://localhost/api/collections/run", { method: "POST", headers: { "content-type": "application/json" }, body });
}

function crossOriginRequest(body: string): Request {
  return new Request("http://localhost/api/collections/run", { method: "POST", headers: { "content-type": "application/json", origin: "https://other.example" }, body });
}

describe("POST /api/collections/run", () => {
  beforeEach(() => {
    mockedRun.mockReset();
  });

  it("TC-132 rejects cross-origin requests before parsing or running", async () => {
    const response = await POST(crossOriginRequest(JSON.stringify({ version: 1 })));
    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toMatchObject({ error: "Origen no permitido" });
  });

  it("TC-133 rejects malformed JSON before the collection boundary", async () => {
    const response = await POST(request("{"));
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ error: "El cuerpo debe ser JSON válido" });
  });

  it("TC-134 rejects a non-object JSON body", async () => {
    const response = await POST(request("[]"));
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ error: "La configuración debe ser un objeto JSON" });
  });

  it("TC-135 rejects an invalid search contract before provider or persistence work", async () => {
    const response = await POST(request(JSON.stringify({ version: 1, sourceMode: "selected-sources" })));
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ error: expect.stringContaining("selected-sources requiere") });
  });

  it("TC-136 reports missing Supabase without running a disposable collection", async () => {
    mockedRun.mockResolvedValue({ kind: "persistence-unavailable", origin: "fallback", criteria: {} as never });
    const response = await POST(request(JSON.stringify({ version: 1 })));
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({ status: "persistence-unavailable", origin: "fallback" });
  });

  it("TC-137 maps a duplicate run to conflict", async () => {
    mockedRun.mockResolvedValue({ kind: "duplicate", origin: "supabase", criteria: {} as never });
    const response = await POST(request(JSON.stringify({ version: 1 })));
    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toMatchObject({ status: "duplicate" });
  });

  it("TC-138 explains blocked technical filters", async () => {
    mockedRun.mockResolvedValue({ kind: "blocked", origin: "supabase", plan: { ...plan, state: "blocked", unsupportedFilters: ["locations"] }, result });
    const response = await POST(request(JSON.stringify({ version: 1 })));
    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toMatchObject({ status: "blocked", error: expect.stringContaining("ubicaciones") });
  });

  it("TC-139 explains a blocked source-method plan without filter details", async () => {
    mockedRun.mockResolvedValue({ kind: "blocked", origin: "supabase", plan: { ...plan, state: "blocked" }, result });
    const response = await POST(request(JSON.stringify({ version: 1 })));
    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toMatchObject({ error: expect.stringContaining("fuente habilitada") });
  });

  it("TC-140 preserves an unexpected blocked filter name without leaking a blank message", async () => {
    mockedRun.mockResolvedValue({ kind: "blocked", origin: "supabase", plan: { ...plan, state: "blocked", unsupportedFilters: ["otro"] as never }, result });
    const response = await POST(request(JSON.stringify({ version: 1 })));
    expect(response.status).toBe(422);
    await expect(response.json()).resolves.toMatchObject({ error: expect.stringContaining("otro") });
  });

  it("TC-141 returns the completed catalog summary", async () => {
    mockedRun.mockResolvedValue({ kind: "completed", origin: "supabase", plan, result, persistedCount: 2, recordedRuns: 1 });
    const response = await POST(request(JSON.stringify({ version: 1 })));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ status: "completed", persistedCount: 2, recordedRuns: 1, result: { received: 0 } });
  });

  it("TC-142 hides unexpected runner errors behind a technical failure response", async () => {
    mockedRun.mockRejectedValue(new Error("provider detail"));
    const response = await POST(request(JSON.stringify({ version: 1 })));
    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({ status: "failed", error: "No se pudo completar la recopilación; revisá el historial técnico." });
  });
});
