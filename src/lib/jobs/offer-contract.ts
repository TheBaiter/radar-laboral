import { z } from "zod";

/** Supabase uses UUIDs; the local file store also accepts provider ids such as `remotive:123`. */
export const offerIdSchema = z.union([
  z.string().uuid(),
  z.string().max(200).regex(/^[A-Za-z0-9][A-Za-z0-9_.-]{0,80}(?::[A-Za-z0-9][A-Za-z0-9_.:/~%+-]{0,160})+$/, "Identificador de oferta invalido"),
]);
export const opaqueKeySchema = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]{7,127}$/, "Identificador de operacion invalido");
const evidenceRefSchema = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/, "Referencia opaca invalida");

export const selectionStateSchema = z.enum(["selected", "cleared"]);
export const selectionWriteSchema = z.object({
  jobId: offerIdSchema,
  selectionState: selectionStateSchema,
  expectedVersion: z.number().int().min(0),
  idempotencyKey: opaqueKeySchema,
}).strict();

export const externalStatusSchema = z.enum([
  "manual_action_required", "sent_by_external_operator", "delivery_failed",
  "reply_received", "failed", "cancelled",
]);
export const evidenceSourceSchema = z.enum(["operator_report", "gmail", "other"]);
export const channelSchema = z.enum(["email", "portal", "other"]);
export const reasonCodeSchema = z.enum([
  "operator_confirmation_required", "delivery_failure",
  "technical_failure", "operator_cancelled",
]);

export const externalStatusWriteSchema = z.object({
  jobId: offerIdSchema,
  externalStatus: externalStatusSchema,
  channel: channelSchema.nullable().default(null),
  attemptId: evidenceRefSchema.nullable().default(null),
  evidenceSource: evidenceSourceSchema,
  evidenceRef: evidenceRefSchema,
  reasonCode: reasonCodeSchema.nullable().default(null),
  observedAt: z.string().datetime({ offset: true }).optional(),
  expectedVersion: z.number().int().min(0),
  idempotencyKey: opaqueKeySchema,
}).strict().superRefine((value, context) => {
  const needsReason = ["manual_action_required", "delivery_failed", "failed", "cancelled"].includes(value.externalStatus);
  if (needsReason !== Boolean(value.reasonCode)) {
    context.addIssue({ code: "custom", path: ["reasonCode"], message: "El motivo es obligatorio solamente en estados de incidente" });
  }
  if (value.evidenceSource === "gmail" && value.channel !== "email") {
    context.addIssue({ code: "custom", path: ["channel"], message: "La evidencia Gmail requiere canal email" });
  }
  if (value.externalStatus === "reply_received" && value.channel !== "email") {
    context.addIssue({ code: "custom", path: ["channel"], message: "Una respuesta debe corresponder a un canal email" });
  }
  if (value.observedAt && (Date.parse(value.observedAt) > Date.now() + 300_000 || Date.parse(value.observedAt) < Date.parse("2000-01-01"))) {
    context.addIssue({ code: "custom", path: ["observedAt"], message: "Fecha de observacion fuera de rango" });
  }
});

export const selectionReceiptSchema = z.object({
  jobId: offerIdSchema, selectionState: selectionStateSchema,
  selectionVersion: z.number().int().min(1), updatedAt: z.string(), replayed: z.boolean(),
});
export const externalStatusReceiptSchema = z.object({
  jobId: offerIdSchema, externalStatus: externalStatusSchema,
  statusVersion: z.number().int().min(1), evidenceSource: evidenceSourceSchema,
  evidenceRef: evidenceRefSchema, observedAt: z.string(), replayed: z.boolean(),
});
export type SelectionWrite = z.infer<typeof selectionWriteSchema>;
export type ExternalStatusWrite = z.infer<typeof externalStatusWriteSchema>;
export type SelectionReceipt = z.infer<typeof selectionReceiptSchema>;
export type ExternalStatusReceipt = z.infer<typeof externalStatusReceiptSchema>;

export type CatalogErrorCode = "INVALID_INPUT" | "OFFER_NOT_FOUND" | "CONFLICT" |
  "PERSISTENCE_FAILURE" | "PERSISTENCE_UNAVAILABLE" | "CURSOR_INVALID";

/** Safe, typed error boundary shared by the local CLI and catalog-only API. */
export class CatalogError extends Error {
  constructor(readonly code: CatalogErrorCode, message: string) { super(message); this.name = "CatalogError"; }
}

export function catalogErrorResponse(error: unknown) {
  const statusCode = error instanceof CatalogError ? error.code : "PERSISTENCE_FAILURE";
  const messages: Record<CatalogErrorCode, string> = {
    INVALID_INPUT: "Parametros invalidos",
    OFFER_NOT_FOUND: "Oferta no encontrada",
    CONFLICT: "Conflicto de version o idempotencia",
    PERSISTENCE_FAILURE: "Error al consultar o guardar el catalogo",
    PERSISTENCE_UNAVAILABLE: "No hay persistencia de catalogo disponible",
    CURSOR_INVALID: "Cursor invalido o expirado",
  };
  return { version: 1 as const, error: { code: statusCode, message: messages[statusCode] } };
}

export function mapCatalogError(error: unknown): CatalogError {
  if (error instanceof CatalogError) return error;
  const message = error && typeof error === "object" && "message" in error ? String(error.message) : "";
  const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
  if (code === "23505") return new CatalogError("CONFLICT", "Conflicto de version o idempotencia");
  if (message.includes("OFFER_NOT_FOUND")) return new CatalogError("OFFER_NOT_FOUND", "Oferta no encontrada");
  if (message.includes("CONFLICT") || message.includes("23505")) return new CatalogError("CONFLICT", "Conflicto de version o idempotencia");
  if (message.includes("INVALID_INPUT")) return new CatalogError("INVALID_INPUT", "Parametros invalidos");
  return new CatalogError("PERSISTENCE_FAILURE", "La persistencia no pudo completar la operacion");
}

/** A cursor is bound to one selected-offer sort/filter contract, never to a mutable offset. */
const cursorDataSchema = z.object({ v: z.literal(1), state: z.literal("selected"), at: z.string().datetime({ offset: true }), id: offerIdSchema }).strict();
export type SelectionCursor = z.infer<typeof cursorDataSchema>;
export function encodeSelectionCursor(cursor: SelectionCursor): string {
  return Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url");
}
export function decodeSelectionCursor(raw: string): SelectionCursor {
  try {
    if (!/^[A-Za-z0-9_-]{8,500}$/.test(raw)) throw new Error("bad length");
    const parsed = cursorDataSchema.parse(JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as unknown);
    if (encodeSelectionCursor(parsed) !== raw) throw new Error("noncanonical");
    return parsed;
  } catch { throw new CatalogError("CURSOR_INVALID", "Cursor invalido o expirado"); }
}
