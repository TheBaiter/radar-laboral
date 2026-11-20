import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  CatalogError, catalogErrorResponse, decodeSelectionCursor, encodeSelectionCursor,
  externalStatusWriteSchema, mapCatalogError, selectionWriteSchema,
} from "./offer-contract";

const jobId = "00000000-0000-4000-8000-000000000001";
const key = "operator_20261119_0001";
const selectionMigration = readFileSync(fileURLToPath(new URL("../../../supabase/migrations/0006_offer_selection_external_status.sql", import.meta.url)), "utf8");
const statusConstraintsMigration = readFileSync(fileURLToPath(new URL("../../../supabase/migrations/0007_offer_external_status_defense_in_depth.sql", import.meta.url)), "utf8");
const digestSearchPathMigration = readFileSync(fileURLToPath(new URL("../../../supabase/migrations/0008_offer_selection_digest_search_path.sql", import.meta.url)), "utf8");
const secureSearchPathMigration = readFileSync(fileURLToPath(new URL("../../../supabase/migrations/0009_offer_selection_secure_search_path.sql", import.meta.url)), "utf8");
const projectionConsistencyMigration = readFileSync(fileURLToPath(new URL("../../../supabase/migrations/0010_offer_external_status_projection_consistency.sql", import.meta.url)), "utf8");

describe("offer selection/external evidence boundaries", () => {
  it("TC-190 validates explicit selection and rejects ambiguous versions/identities", () => {
    expect(selectionWriteSchema.safeParse({ jobId, selectionState: "selected", expectedVersion: 0, idempotencyKey: key }).success).toBe(true);
    expect(selectionWriteSchema.safeParse({ jobId, selectionState: "sent", expectedVersion: 0, idempotencyKey: key }).success).toBe(false);
    expect(selectionWriteSchema.safeParse({ jobId, selectionState: "selected", expectedVersion: -1, idempotencyKey: key }).success).toBe(false);
    expect(selectionWriteSchema.safeParse({ jobId: "fixture-1", selectionState: "selected", expectedVersion: 0, idempotencyKey: key }).success).toBe(false);
    expect(selectionWriteSchema.safeParse({ jobId: "lever:team:eu:id-1", selectionState: "selected", expectedVersion: 0, idempotencyKey: key }).success).toBe(true);
  });

  it("TC-191 rejects message bodies, Gmail email addresses and missing correlation evidence", () => {
    const base = {
      jobId, externalStatus: "sent_by_external_operator", channel: "email",
      evidenceSource: "gmail", evidenceRef: "msg_012345", expectedVersion: 0, idempotencyKey: key,
    };
    expect(externalStatusWriteSchema.safeParse(base).success).toBe(true);
    expect(externalStatusWriteSchema.safeParse({ ...base, evidenceRef: "person@example.com" }).success).toBe(false);
    expect(externalStatusWriteSchema.safeParse({ ...base, evidenceRef: "https://gmail.com/?token=secret" }).success).toBe(false);
    expect(externalStatusWriteSchema.safeParse({ ...base, evidenceRef: "Mensaje completo" }).success).toBe(false);
    expect(externalStatusWriteSchema.safeParse({ ...base, evidenceSource: "gmail", channel: "portal" }).success).toBe(false);
    expect(externalStatusWriteSchema.safeParse({ ...base, externalStatus: "reply_received", channel: "portal" }).success).toBe(false);
  });

  it("TC-192 enforces constrained reasons for incidents and no inferred applicant lifecycle", () => {
    const base = {
      jobId, externalStatus: "failed", channel: "portal",
      evidenceSource: "operator_report", evidenceRef: "incident_2", expectedVersion: 1, idempotencyKey: key,
    };
    expect(externalStatusWriteSchema.safeParse(base).success).toBe(false);
    expect(externalStatusWriteSchema.safeParse({ ...base, reasonCode: "technical_failure" }).success).toBe(true);
    expect(externalStatusWriteSchema.safeParse({ ...base, reasonCode: "reply_observed" }).success).toBe(false);
    expect(externalStatusWriteSchema.safeParse({ ...base, externalStatus: "sent_by_external_operator", reasonCode: "technical_failure" }).success).toBe(false);
    expect(externalStatusWriteSchema.safeParse({ ...base, externalStatus: "interview" }).success).toBe(false);
  });

  it("TC-193 uses a canonical, state-bound and bounded selection cursor", () => {
    const input = { v: 1 as const, state: "selected" as const, at: "2026-11-19T10:15:00.000Z", id: jobId };
    const cursor = encodeSelectionCursor(input);
    expect(decodeSelectionCursor(cursor)).toEqual(input);
    expect(() => decodeSelectionCursor("garbage")).toThrow(CatalogError);
    expect(() => decodeSelectionCursor(Buffer.from(JSON.stringify({ ...input, state: "cleared" })).toString("base64url"))).toThrow("Cursor invalido");
  });

  it("TC-194 maps DB conflict conditions into stable non-sensitive errors", () => {
    expect(mapCatalogError({ message: "CONFLICT" }).code).toBe("CONFLICT");
    expect(mapCatalogError({ code: "23505", message: "duplicate key value violates unique constraint" }).code).toBe("CONFLICT");
    expect(mapCatalogError({ message: "OFFER_NOT_FOUND" }).code).toBe("OFFER_NOT_FOUND");
    expect(catalogErrorResponse(new CatalogError("PERSISTENCE_UNAVAILABLE", "secret"))).toEqual({
      version: 1, error: { code: "PERSISTENCE_UNAVAILABLE", message: "No hay persistencia de catalogo disponible" },
    });
  });

  it("TC-200 rejects a null selection state at the SQL input boundary", () => {
    expect(selectionMigration).toContain("p_state is null or p_state not in ('selected','cleared')");
  });

  it("TC-201 keeps direct status-table writes within the evidence contract", () => {
    expect(statusConstraintsMigration).toContain("external_event_evidence_ref_format");
    expect(statusConstraintsMigration).toContain("external_status_reason_consistency");
    expect(statusConstraintsMigration).toContain("external_status_gmail_channel");
  });

  it("TC-202 exposes pgcrypto to SECURITY DEFINER catalog RPCs", () => {
    expect(digestSearchPathMigration).toContain("set search_path = public, extensions");
  });

  it("TC-203 restricts SECURITY DEFINER RPCs to trusted schemas", () => {
    expect(secureSearchPathMigration).toContain("set search_path = pg_catalog, extensions");
  });

  it("TC-205 keeps direct external-status projections tied to their event", () => {
    expect(projectionConsistencyMigration).toContain("external_event_job_id_id_key");
    expect(projectionConsistencyMigration).toContain("external_status_event_same_job_fkey");
    expect(projectionConsistencyMigration).toContain("external_event_gmail_channel_required");
    expect(projectionConsistencyMigration).toContain("external_status_reply_channel");
    expect(projectionConsistencyMigration).toContain("external_status_reason_required");
    expect(projectionConsistencyMigration).toContain("EXTERNAL_STATUS_PROJECTION_MISMATCH");
  });
});
