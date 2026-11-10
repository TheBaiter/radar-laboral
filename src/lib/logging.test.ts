import { afterEach, describe, expect, it, vi } from "vitest";
import { ConnectorHttpError } from "./connectors/contracts";
import { logError, logEvent } from "./logging";

describe("structured logging", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("TC-014 emits JSON info and warning events with context", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-09T12:00:00.000Z"));
    const info = vi.spyOn(console, "info").mockImplementation(() => undefined);
    const warning = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    logEvent("info", "demo.ready", { jobs: 3 });
    logEvent("warn", "demo.fallback", { source: "supabase" });

    expect(JSON.parse(info.mock.calls[0][0])).toEqual({ timestamp: "2026-11-09T12:00:00.000Z", level: "info", event: "demo.ready", context: { jobs: 3 } });
    expect(JSON.parse(warning.mock.calls[0][0]).event).toBe("demo.fallback");
  });

  it("TC-015 normalizes Error and non-Error failures", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);

    logError("app.failed", new Error("broken"), { route: "/" });
    logError("app.failed", "unknown failure");

    expect(JSON.parse(error.mock.calls[0][0]).context.error).toMatchObject({ name: "Error", message: "broken" });
    expect(JSON.parse(error.mock.calls[1][0]).context.error).toEqual({ message: "unknown failure" });

    const withoutStack = new Error("without stack");
    Object.defineProperty(withoutStack, "stack", { value: undefined });
    logError("app.failed", withoutStack);
    expect(JSON.parse(error.mock.calls[2][0]).context.error).toEqual({ name: "Error", message: "without stack" });
  });

  it("TC-095 preserves provider retry metadata in structured errors", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);

    logError("connector.failed", new ConnectorHttpError(429, "example.com", "30"));

    expect(JSON.parse(error.mock.calls[0][0]).context.error).toMatchObject({ name: "ConnectorHttpError", status: "429", hostname: "example.com", retryAfter: "30" });
  });

  it("TC-108 preserves structured database diagnostics without logging unrelated fields", () => {
    const output = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const databaseError = Object.assign(new Error("database rejected the row"), { code: "23505", details: "canonical_url conflict", hint: "use the existing row", secret: "do-not-log" });

    logError("persistence.failed", databaseError);

    expect(JSON.parse(output.mock.calls[0][0]).context.error).toMatchObject({ code: "23505", details: "canonical_url conflict", hint: "use the existing row" });
    expect(JSON.parse(output.mock.calls[0][0]).context.error.secret).toBeUndefined();
  });
});

