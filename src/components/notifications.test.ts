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

  it("TC-079 appends the approved toast layout after the provider stylesheet", () => {
    const append = vi.fn();
    const style = { id: "", textContent: "" };
    vi.stubGlobal("document", {
      createElement: vi.fn(() => style),
      head: { append },
    });

    notifyWarning("Falta una fuente");

    expect(style.id).toBe("radar-toast-layout");
    expect(style.textContent).toContain("top: 132px !important");
    expect(append).toHaveBeenCalledWith(style);
    vi.unstubAllGlobals();
  });

  it("TC-031 deduplicates persistent warning conditions during one browser runtime", () => {
    notifyWarningOnce("test:persistent-warning", "Aviso persistente");
    notifyWarningOnce("test:persistent-warning", "Aviso persistente");
    expect(toast.warning).toHaveBeenCalledTimes(1);
  });
});

