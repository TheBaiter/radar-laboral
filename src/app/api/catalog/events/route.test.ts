import { afterEach, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { GET } from "./route";
import { assertSharedCatalogEnv, getLocalCatalogPath } from "@/lib/jobs/local-store";
import * as bookmarks from "../../saved-jobs/route";
import * as selections from "../../offer-selections/route";
import { saveRadarBatch } from "@/lib/jobs/radar-client";

const dir = "data/local/events-" + randomUUID();
afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(dir, { recursive: true, force: true });
});

it("isolates demo mode from real markers, writes and watchers", async () => {
  vi.stubEnv("RADAR_DATA_MODE", "demo");
  const request = new Request("http://localhost/api/catalog/events");
  expect((await GET(request)).status).toBe(204);
  expect(await (await bookmarks.GET()).json()).toMatchObject({ ids: [], origin: "demo" });
  expect(await (await selections.GET(request)).json()).toMatchObject({ items: [], origin: "demo" });
  expect((await bookmarks.PUT(request)).status).toBe(403);
  expect((await selections.PUT(request)).status).toBe(403);
});

it("refuses ambiguous environment overrides and invalid catalog paths", async () => {
  await mkdir(dir, { recursive: true });
  await writeFile(dir + "/.env.production.local", "RADAR_LOCAL_DATA_FILE=data/local/other.json");
  expect(() => assertSharedCatalogEnv(dir)).toThrow("CATALOG_ENV_CONFLICT");
  vi.stubEnv("RADAR_LOCAL_DATA_FILE", "../other.json");
  expect(() => getLocalCatalogPath()).toThrow("INVALID_CATALOG_PATH");
});

it("closes local event subscriptions on abort and cancellation", async () => {
  vi.stubEnv("RADAR_DATA_MODE", "local");
  vi.stubEnv("RADAR_LOCAL_DATA_FILE", dir + "/test.json");
  for (const abort of [true, false]) {
    const controller = new AbortController();
    const response = await GET(new Request("http://localhost/api/catalog/events", { signal: controller.signal }));
    const reader = response.body!.getReader();
    expect((await reader.read()).done).toBe(false);
    if (abort) controller.abort();
    else await reader.cancel();
    expect((await reader.read()).done).toBe(true);
  }
});

it("emits an update at a known expiry without a further file write", async () => {
  vi.stubEnv("RADAR_DATA_MODE", "local");
  vi.stubEnv("RADAR_LOCAL_DATA_FILE", dir + "/test.json");
  const now = new Date();
  const expiry = new Date(now.valueOf() + 2000);
  await saveRadarBatch({ version: 1, kind: "radar-offers", reviewedAt: now.toISOString(), offers: [
    { url: "https://example.com/jobs/timed", title: "Example position", company: "Example Company", expiresAt: expiry.toISOString() },
  ] }, "save", now);
  const controller = new AbortController();
  const response = await GET(new Request("http://localhost/api/catalog/events", { signal: controller.signal }));
  const reader = response.body!.getReader();
  try {
    expect((await reader.read()).done).toBe(false);
    const event = await reader.read();
    expect(event.done).toBe(false);
    expect(Date.now()).toBeGreaterThanOrEqual(expiry.valueOf());
  } finally {
    await reader.cancel();
    controller.abort();
  }
}, 10000);
