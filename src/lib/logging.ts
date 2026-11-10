export type LogLevel = "info" | "warn" | "error";
export type LogContext = Record<string, unknown>;

function serializeError(error: unknown): Record<string, string> {
  if (error instanceof Error) {
    const details = error as Error & { status?: number; hostname?: string; retryAfter?: string | null; code?: string; details?: string; hint?: string };
    return {
      name: error.name,
      message: error.message,
      ...(error.stack ? { stack: error.stack } : {}),
      ...(typeof details.status === "number" ? { status: String(details.status) } : {}),
      ...(details.hostname ? { hostname: details.hostname } : {}),
      ...(details.retryAfter ? { retryAfter: details.retryAfter } : {}),
      ...(details.code ? { code: details.code } : {}),
      ...(details.details ? { details: details.details } : {}),
      ...(details.hint ? { hint: details.hint } : {}),
    };
  }
  return { message: String(error) };
}

/** Emits one structured JSON event so CLI and browser failures can be traced by event name. */
export function logEvent(level: LogLevel, event: string, context: LogContext = {}): void {
  const payload = JSON.stringify({ timestamp: new Date().toISOString(), level, event, context });
  if (level === "error") console.error(payload);
  else if (level === "warn") console.warn(payload);
  else console.info(payload);
}

/** Normalizes an unknown failure before sending it to the structured error channel. */
export function logError(event: string, error: unknown, context: LogContext = {}): void {
  logEvent("error", event, { ...context, error: serializeError(error) });
}

