import { describe, expect, it } from "vitest";
import { GET, PUT } from "./route";

describe("local-only offer selection route", () => {
  it("TC-195 never exposes selected markers through an external origin", async () => {
    const response = await GET(new Request("https://example.com/api/offer-selections"));
    expect(response.status).toBe(403);
  });
  it("TC-196 blocks cross-site selection updates before touching Supabase", async () => {
    const response = await PUT(new Request("http://localhost/api/offer-selections", {
      method: "PUT", headers: { "content-type": "application/json", origin: "https://example.com" },
      body: JSON.stringify({ jobId: "00000000-0000-4000-8000-000000000001" }),
    }));
    expect(response.status).toBe(403);
  });
  it("TC-197 rejects a non-JSON write payload", async () => {
    const response = await PUT(new Request("http://localhost/api/offer-selections", { method: "PUT", body: "job=1" }));
    expect(response.status).toBe(415);
  });
});
