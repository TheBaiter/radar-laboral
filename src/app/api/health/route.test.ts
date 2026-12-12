import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

beforeEach(() => vi.stubEnv("RADAR_LOCAL_DATA_FILE", "data/local/health.test-missing.json"));
afterEach(() => vi.unstubAllEnvs());

describe("GET /api/health", () => {
  it("TC-010 returns service status and current data origin", async () => {
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({ ok: true, service: "radar-laboral", dataOrigin: "local" });
    expect(body.checkedAt).toEqual(expect.any(String));
  });
});
