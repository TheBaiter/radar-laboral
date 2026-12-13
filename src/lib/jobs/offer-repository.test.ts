import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import { fixtureJobs } from "./fixtures";
import { persistJobs } from "./local-store";
import { getExternalStatus, listSelectedMarkers, listSelectedOffers, reportExternalStatus, writeSelection } from "./offer-repository";

const testFile = resolve(process.cwd(), "data", "local", "offer-repository.test.json");
const job = { ...fixtureJobs[0], id: "remotive:selection-1", externalId: "selection-1", source: "remotive" };

beforeEach(async () => {
  vi.stubEnv("RADAR_LOCAL_DATA_FILE", "data/local/offer-repository.test.json");
  vi.stubEnv("RADAR_DATA_MODE", "demo");
  await rm(testFile, { force: true });
  await persistJobs([job]);
});

afterEach(async () => {
  await rm(testFile, { force: true });
  vi.unstubAllEnvs();
});

describe("local offer repository", () => {
  it("TC-217 persists selection versions, idempotency and external status locally", async () => {
    const selected = await writeSelection({ jobId: job.id, selectionState: "selected", expectedVersion: 0, idempotencyKey: "local_selection_1" });
    const replay = await writeSelection({ jobId: job.id, selectionState: "selected", expectedVersion: 0, idempotencyKey: "local_selection_1" });
    const markers = await listSelectedMarkers();
    const offers = await listSelectedOffers();
    const status = await reportExternalStatus({
      jobId: job.id, externalStatus: "manual_action_required", channel: "portal", attemptId: "attempt_1",
      evidenceSource: "operator_report", evidenceRef: "operator_1", reasonCode: "operator_confirmation_required",
      expectedVersion: 0, idempotencyKey: "local_status_1",
    });
    const readStatus = await getExternalStatus(job.id);

    expect(selected).toMatchObject({ origin: "local", selectionVersion: 1, replayed: false });
    expect(replay).toMatchObject({ origin: "local", selectionVersion: 1, replayed: true });
    expect(markers).toEqual([expect.objectContaining({ jobId: job.id, selectionState: "selected", selectionVersion: 1 })]);
    expect(offers.items).toEqual([expect.objectContaining({ jobId: job.id, source: "remotive", selectionVersion: 1 })]);
    expect(status).toMatchObject({ origin: "local", statusVersion: 1, externalStatus: "manual_action_required" });
    expect(readStatus).toMatchObject({ origin: "local", statusVersion: 1, externalStatus: "manual_action_required" });
  });

  it("uses local JSON even when obsolete remote settings remain", async () => {
    vi.stubEnv("RADAR_DATA_MODE", "supabase");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.invalid");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "synthetic-placeholder");
    const network = vi.fn(() => { throw new Error("unexpected network"); });
    vi.stubGlobal("fetch", network);
    try {
      const receipt = await writeSelection({ jobId: job.id, selectionState: "selected", expectedVersion: 0, idempotencyKey: "local_only_selection" });
      expect(receipt).toMatchObject({ origin: "local", selectionVersion: 1 });
      expect(await listSelectedMarkers()).toEqual([expect.objectContaining({ jobId: job.id, selectionState: "selected" })]);
      expect(network).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("TC-218 rejects stale local selection versions", async () => {
    await writeSelection({ jobId: job.id, selectionState: "selected", expectedVersion: 0, idempotencyKey: "local_selection_2" });
    await expect(writeSelection({ jobId: job.id, selectionState: "cleared", expectedVersion: 0, idempotencyKey: "local_selection_3" })).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("TC-220 rejects reuse of a selection idempotency key with changed input", async () => {
    await writeSelection({ jobId: job.id, selectionState: "selected", expectedVersion: 0, idempotencyKey: "local_selection_4" });
    await expect(writeSelection({ jobId: job.id, selectionState: "cleared", expectedVersion: 0, idempotencyKey: "local_selection_4" })).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("TC-221 rejects reuse of an external-status idempotency key with changed input", async () => {
    const input = {
      jobId: job.id, externalStatus: "manual_action_required" as const, channel: "portal" as const, attemptId: "attempt_2",
      evidenceSource: "operator_report" as const, evidenceRef: "operator_2", reasonCode: "operator_confirmation_required" as const,
      expectedVersion: 0, idempotencyKey: "local_status_2",
    };
    await reportExternalStatus(input);
    await expect(reportExternalStatus({ ...input, evidenceRef: "operator_3" })).rejects.toMatchObject({ code: "CONFLICT" });
  });
});
