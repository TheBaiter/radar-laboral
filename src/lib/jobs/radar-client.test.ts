import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFile, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { catalogStatus } from "./catalog-lifecycle";
import { readLocalCatalog, persistJobs, writeSavedJob, updateLocalCatalog } from "./local-store";
import { closeRadarJob, findRadarJob, parseRadarBatch, radarBatchSchema, saveRadarBatch } from "./radar-client";
import { z } from "zod";
import { applyCleanup, previewCleanup } from "./catalog-cleanup";

const testFile = resolve(process.cwd(), "data/local/radar-client.test.json");
const now = new Date("2026-12-12T12:00:00Z");
const tomorrow = new Date("2026-12-13T12:00:00Z");
const url = "https://example.com/careers/1";
const offer = { url, title: "Example position", company: "Example Company" };
const batch = (offers: unknown[], date = now) => ({ version: 1, kind: "radar-offers", reviewedAt: date.toISOString(), offers });

beforeEach(async () => {
  vi.stubEnv("RADAR_LOCAL_DATA_FILE", "data/local/radar-client.test.json");
  vi.stubGlobal("fetch", vi.fn(() => { throw new Error("Network not allowed"); }));
  await rm(testFile, { force: true });
});
afterEach(async () => {
  expect(fetch).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  await rm(testFile, { force: true });
});

describe("offline Radar client", () => {
  it("previews old archived records, protects bookmarks, rejects stale confirmation and suppresses deleted URLs", async () => {
    const second = { ...offer, url: url + "/saved" };
    const third = { ...offer, url: url + "/active" };
    const first = await saveRadarBatch(batch([offer, second, third]), "save", now);
    const id = first.rows[0].id!;
    await closeRadarJob(id, tomorrow);
    await closeRadarJob(second.url, tomorrow);
    await writeSavedJob(first.rows[1].id!, true);
    const cutoff = "2026-12-13";
    const preview = await previewCleanup(cutoff, tomorrow);
    expect(preview).toMatchObject({ count: 1, protectedCount: 1, removed: 0, rows: [{ id }] });
    await writeSavedJob(id, true);
    await expect(applyCleanup(cutoff, preview.token, tomorrow)).rejects.toThrow("CLEANUP_CHANGED");
    await writeSavedJob(id, false);
    const updated = await previewCleanup(cutoff, tomorrow);
    expect(await applyCleanup(cutoff, updated.token, tomorrow)).toMatchObject({ removed: 1, readbackVerified: 1 });
    const state = await readLocalCatalog();
    expect(state?.jobs).toHaveLength(2);
    expect(state?.savedJobIds).toEqual([first.rows[1].id]);
    expect(state?.sourceLinks.some(link => link.jobId === id)).toBe(false);
    expect((await saveRadarBatch(batch([offer], tomorrow), "save", tomorrow)).rows[0]).toMatchObject({ outcome: "removed", id });
    expect(await writeSavedJob(id, true)).toBe(false);
    await expect(applyCleanup(cutoff, updated.token, tomorrow)).rejects.toThrow("CLEANUP_CHANGED");
  });

  it("keeps ambiguous legacy identities out of cleanup", async () => {
    const result = await saveRadarBatch(batch([offer, { ...offer, url: url + "/other" }]), "save", now);
    const id = result.rows[0].id!;
    await closeRadarJob(id, tomorrow);
    await updateLocalCatalog(state => ({ ...state, sourceLinks: [...state.sourceLinks,
      { jobId: result.rows[1].id!, source: "legacy", externalId: "alias", sourceUrl: url, lastSeenAt: now.toISOString() }] }));
    expect(await previewCleanup("2026-12-13", tomorrow)).toMatchObject({ count: 0, protectedCount: 1 });
  });

  it("provides a machine-readable schema and validates strict public fields without writing", async () => {
    expect(z.toJSONSchema(radarBatchSchema, { unrepresentable: "any" })).toHaveProperty("properties.offers");
    expect(parseRadarBatch(batch([offer]), now).offers).toHaveLength(1);
    for (const bad of [
      batch([{ ...offer, applicantEmail: "synthetic@example.invalid" }]),
      batch([{ ...offer, url: "https://example.com/jobs?token=synthetic" }]),
      batch([{ ...offer, postedAt: tomorrow.toISOString() }]),
      batch([offer], tomorrow),
      batch([offer], new Date("2026-10-01T00:00:00Z")),
      batch(Array.from({ length: 501 }, () => offer)),
    ]) await expect(saveRadarBatch(bad, "save", now)).rejects.toThrow();
    expect(await readLocalCatalog()).toBeNull();
  });

  it("saves in one transaction, reports URL/date, and rejects canonical duplicates without rewriting", async () => {
    const result = await saveRadarBatch(batch([offer, { ...offer, url: url + "?utm_source=example#details" }]), "save", now);
    expect(result).toMatchObject({ received: 2, written: 1, rejected: 1, readbackVerified: 1 });
    expect(result.rows[0]).toMatchObject({ url, outcome: "inserted", firstSavedAt: now.toISOString(), lastVerifiedAt: now.toISOString() });
    expect(result.rows[1]).toMatchObject({ outcome: "duplicate", id: result.rows[0].id });
    const before = await readFile(testFile, "utf8");
    const repeated = await saveRadarBatch(batch([offer], tomorrow), "save", tomorrow);
    expect(repeated.rows[0]).toMatchObject({ outcome: "duplicate", firstSavedAt: now.toISOString() });
    expect(await readFile(testFile, "utf8")).toBe(before);
    const state = await readLocalCatalog();
    expect(state?.jobs).toHaveLength(1);
    expect(state?.sourceRuns).toHaveLength(1);
    expect(findRadarJob(state, url + "?gclid=ignored")?.id).toBe(result.rows[0].id);
  });

  it("accepts only explicit newer refreshes and keeps identity, known facts and saved markers", async () => {
    const first = await saveRadarBatch(batch([{ ...offer, postedAt: "2026-12-01T00:00:00Z", salary: "1000 USD",
      summary: "Public job summary", location: "Example City", tags: ["Example"] }]), "save", now);
    const id = first.rows[0].id!;
    await writeSavedJob(id, true);
    expect((await saveRadarBatch(batch([offer]), "refresh", now)).rows[0].outcome).toBe("outdated");
    expect((await saveRadarBatch(batch([{ ...offer, url: url + "/different" }], tomorrow), "refresh", tomorrow)).rows[0].outcome).toBe("not-found");
    const result = await saveRadarBatch(batch([{ ...offer, title: "Updated title" }], tomorrow), "refresh", tomorrow);
    expect(result.rows[0]).toMatchObject({ id, outcome: "refreshed", firstSavedAt: now.toISOString(), lastVerifiedAt: tomorrow.toISOString() });
    const state = await readLocalCatalog();
    expect(state?.savedJobIds).toEqual([id]);
    expect(state?.jobs[0]).toMatchObject({ id, title: "Updated title", postedAt: "2026-12-01T00:00:00.000Z",
      salary: "1000 USD", description: "Public job summary", location: "Example City", tags: ["Example"], discoveredAt: now.toISOString() });
  });

  it("does not erase expiry, does not auto-delete closed records, and requires new evidence to reopen", async () => {
    const expiresAt = tomorrow.toISOString();
    const result = await saveRadarBatch(batch([{ ...offer, expiresAt }]), "save", now);
    const id = result.rows[0].id!;
    const expired = findRadarJob(await readLocalCatalog(), id)!;
    expect(catalogStatus(expired, tomorrow)).toBe("expired");
    expect((await saveRadarBatch(batch([offer], tomorrow), "refresh", tomorrow)).rows[0].outcome).toBe("expired");
    expect((await saveRadarBatch(batch([{ ...offer, url: url + "/old", expiresAt }], tomorrow), "save", tomorrow)).rows[0].outcome).toBe("expired");
    expect(await closeRadarJob(id, tomorrow)).toMatchObject({ outcome: "closed", readbackVerified: 1, url });
    expect(await closeRadarJob(id, tomorrow)).toMatchObject({ outcome: "already-closed" });
    expect(await closeRadarJob("unknown", tomorrow)).toMatchObject({ outcome: "not-found" });
    expect(catalogStatus(findRadarJob(await readLocalCatalog(), id)!, tomorrow)).toBe("closed");
    expect((await saveRadarBatch(batch([{ ...offer, expiresAt: null }], tomorrow), "refresh", tomorrow)).rows[0].outcome).toBe("outdated");
    const later = new Date("2026-12-14T12:00:00Z");
    expect((await saveRadarBatch(batch([{ ...offer, expiresAt: null }], later), "refresh", later)).rows[0].outcome).toBe("refreshed");
    expect(catalogStatus(findRadarJob(await readLocalCatalog(), id)!, later)).toBe("active");
    expect((await readLocalCatalog())?.jobs).toHaveLength(1);
  });

  it("matches existing URL aliases, detects ambiguous identities and does not fabricate legacy save dates", async () => {
    const first = await saveRadarBatch(batch([offer]), "save", now);
    const original = findRadarJob(await readLocalCatalog(), first.rows[0].id!)!;
    const legacy = { ...original, id: "legacy:one", source: "legacy", externalId: "one", url: "https://example.com/legacy/1", lifecycle: undefined };
    await persistJobs([legacy]);
    const alias = "https://example.com/legacy/alias";
    await updateLocalCatalog((state) => ({ ...state, sourceLinks: [...state.sourceLinks,
      { jobId: legacy.id, source: "legacy", externalId: "alias", sourceUrl: alias, lastSeenAt: now.toISOString() },
      { jobId: legacy.id, source: "legacy", externalId: "ambiguous", sourceUrl: url, lastSeenAt: now.toISOString() }] }));
    expect((await saveRadarBatch(batch([offer], tomorrow), "save", tomorrow)).rows[0].outcome).toBe("conflict");
    const refreshed = await saveRadarBatch(batch([{ ...offer, url: alias }], tomorrow), "refresh", tomorrow);
    expect(refreshed.rows[0]).toMatchObject({ id: legacy.id, outcome: "refreshed", firstSavedAt: null });
    expect(findRadarJob(await readLocalCatalog(), alias)?.url).toBe(legacy.url);
  });

  it("supports actual per-offer observations and rejects repeated identities inside a refresh batch", async () => {
    const earlier = "2026-12-12T11:00:00.000Z";
    const result = await saveRadarBatch(batch([{ ...offer, reviewedAt: earlier }, { ...offer, url: url + "/second" }]), "save", now);
    expect(result.rows[0].lastVerifiedAt).toBe(earlier);
    expect(result.rows[1].lastVerifiedAt).toBe(now.toISOString());
    const refresh = await saveRadarBatch(batch([offer, { ...offer, reviewedAt: tomorrow.toISOString() }], tomorrow), "refresh", tomorrow);
    expect(refresh.rows.map((row) => row.outcome)).toEqual(["refreshed", "duplicate"]);
    expect(refresh.readbackVerified).toBe(1);
  });

  it("serializes concurrent writes so only one insertion can win", async () => {
    const results = await Promise.all([saveRadarBatch(batch([offer]), "save", now), saveRadarBatch(batch([offer]), "save", now)]);
    expect(results.flatMap((result) => result.rows.map((row) => row.outcome)).sort()).toEqual(["duplicate", "inserted"]);
    expect((await readLocalCatalog())?.jobs).toHaveLength(1);
  });
});
