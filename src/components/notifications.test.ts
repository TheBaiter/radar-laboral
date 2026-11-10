import { beforeEach, describe, expect, it, vi } from "vitest";

const toast = vi.hoisted(() => ({ error: vi.fn(), warning: vi.fn() }));

vi.mock("nextjs-toast-notify", () => ({ showToast: toast }));

import { notifyError, notifyWarning, notifyWarningOnce } from "./notifications";

describe("notification policy", () => {
  beforeEach(() => {
    toast.error.mockClear();
    toast.warning.mockClear();
  });

  it("TC-019 routes recoverable warnings to the approved provider", () => {
    notifyWarning("Falta una fuente");
    expect(toast.warning).toHaveBeenCalledWith("Falta una fuente", expect.objectContaining({ duration: 5000, position: "top-right" }));
  });

  it("TC-020 routes errors to the approved provider without a success channel", () => {
    notifyError("No se pudo cargar");
    expect(toast.error).toHaveBeenCalledWith("No se pudo cargar", expect.objectContaining({ duration: 5000, position: "top-right" }));
    expect(toast).not.toHaveProperty("success");
  });

  it("TC-079 appends the global wrapping toast layer after the provider stylesheet", () => {
    const append = vi.fn();
    const observe = vi.fn();
    const style = { id: "", textContent: "" };
    vi.stubGlobal("document", {
      createElement: vi.fn(() => style),
      head: { append },
      body: {},
      querySelectorAll: vi.fn(() => []),
    });
    class TestMutationObserver {
      constructor(callback: unknown) { void callback; }
      observe = observe;
    }
    vi.stubGlobal("MutationObserver", TestMutationObserver);

    notifyWarning("Falta una fuente");

    expect(style.id).toBe("radar-toast-layout");
    expect(style.textContent).toContain("top: 132px !important");
    expect(style.textContent).toContain("position: fixed !important");
    expect(style.textContent).toContain("z-index: var(--layer-toast, 2147483000) !important");
    expect(style.textContent).toContain("position: relative !important");
    expect(style.textContent).toContain("min-width: 0 !important");
    expect(style.textContent).toContain("max-width: 280px !important");
    expect(style.textContent).toContain("white-space: normal !important");
    expect(style.textContent).toContain("overflow-wrap: anywhere !important");
    expect(append).toHaveBeenCalledWith(style);
    expect(observe).toHaveBeenCalledWith({}, { childList: true, subtree: true });
    vi.unstubAllGlobals();
  });

  it("TC-091 upgrades provider roles and makes toast dismissal keyboard accessible", () => {
    const closeClick = vi.fn();
    const keyHandlers: Array<(event: { key: string; preventDefault: () => void }) => void> = [];
    const close = {
      dataset: {} as Record<string, string>,
      setAttribute: vi.fn(),
      addEventListener: vi.fn((_event: string, handler: (event: { key: string; preventDefault: () => void }) => void) => keyHandlers.push(handler)),
      click: closeClick,
    };
    const warningToast = {
      classList: { contains: vi.fn(() => true) },
      setAttribute: vi.fn(),
      querySelector: vi.fn(() => close),
    };
    const errorToast = {
      classList: { contains: vi.fn(() => false) },
      setAttribute: vi.fn(),
      querySelector: vi.fn(() => null),
    };
    vi.stubGlobal("document", { querySelectorAll: vi.fn(() => [warningToast, errorToast]) });

    notifyWarning("Aviso informativo");
    notifyError("Error bloqueante");
    notifyWarning("Aviso repetido");

    expect(warningToast.setAttribute).toHaveBeenCalledWith("role", "status");
    expect(warningToast.setAttribute).toHaveBeenCalledWith("aria-live", "polite");
    expect(errorToast.setAttribute).toHaveBeenCalledWith("role", "alert");
    expect(errorToast.setAttribute).toHaveBeenCalledWith("aria-live", "assertive");
    expect(close.setAttribute).toHaveBeenCalledWith("role", "button");
    expect(close.setAttribute).toHaveBeenCalledWith("tabindex", "0");
    expect(close.setAttribute).toHaveBeenCalledWith("aria-label", "Cerrar aviso");

    const preventDefault = vi.fn();
    keyHandlers[0]({ key: "Escape", preventDefault });
    expect(closeClick).not.toHaveBeenCalled();
    keyHandlers[0]({ key: "Enter", preventDefault });
    expect(preventDefault).toHaveBeenCalledTimes(1);
    expect(closeClick).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it("TC-031 deduplicates persistent warning conditions during one browser runtime", () => {
    notifyWarningOnce("test:persistent-warning", "Aviso persistente");
    notifyWarningOnce("test:persistent-warning", "Aviso persistente");
    expect(toast.warning).toHaveBeenCalledTimes(1);
  });
});

