import { describe, expect, it } from "vitest";
import { GET } from "./route";

describe("GET /api/health", () => {
  it("TC-010 returns service status and current data origin", async () => {
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({ ok: true, service: "radar-laboral", dataOrigin: "demo" });
    expect(body.checkedAt).toEqual(expect.any(String));
  });
});
