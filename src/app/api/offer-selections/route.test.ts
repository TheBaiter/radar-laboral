import { describe, expect, it } from "vitest";
import { GET, PUT } from "./route";

describe("local-only offer selection route", () => {
  it("TC-195 never exposes selected markers through an external origin", async () => {
    const response = await GET(new Request("https://example.com/api/offer-selections"));
    expect(response.status).toBe(403);
  });
  it("TC-196 blocks cross-site selection updates before touching the local catalog", async () => {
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
  it("TC-206 accepts localhost aliases for the same local origin", async () => {
    const response = await PUT(new Request("http://localhost:3000/api/offer-selections", {
      method: "PUT",
      headers: { "content-type": "application/json", origin: "http://127.0.0.1:3000" },
      body: JSON.stringify({}),
    }));
    expect(response.status).toBe(400);
  });
  it("TC-208 accepts the IPv6 loopback alias for the same local origin", async () => {
    const response = await PUT(new Request("http://[::1]:3000/api/offer-selections", {
      method: "PUT",
      headers: { "content-type": "application/json", origin: "http://[::1]:3000" },
      body: JSON.stringify({}),
    }));
    expect(response.status).toBe(400);
  });
});
