import { describe, expect, it } from "vitest";
import { GET } from "./route";

describe("GET /api/health", () => {
  it("declara el servicio activo y el origen de datos actual", async () => {
    const response = GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({ ok: true, service: "radar-laboral", dataOrigin: "demo" });
    expect(body.checkedAt).toEqual(expect.any(String));
  });
});
