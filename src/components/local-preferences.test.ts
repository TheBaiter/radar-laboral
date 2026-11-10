import { afterEach, describe, expect, it, vi } from "vitest";
import { getStorageEventValue, saveSettings, updateSavedJob } from "./local-preferences";

const validSettings = { roles: "Frontend", technologies: "React", locations: "Argentina", mode: "Remoto e híbrido" };

afterEach(() => vi.unstubAllGlobals());

describe("local preferences persistence", () => {
  it("TC-073 reports a successful browser write", () => {
    const storage = { setItem: vi.fn() };
    vi.stubGlobal("window", { localStorage: storage });

    expect(saveSettings(validSettings)).toBe(true);
    expect(storage.setItem).toHaveBeenCalledWith("radar-laboral:v1:settings", JSON.stringify(validSettings));
  });

  it("TC-074 reports a storage failure instead of claiming success", () => {
    const storage = { setItem: vi.fn(() => { throw new Error("storage blocked"); }) };
    vi.stubGlobal("window", { localStorage: storage });

    expect(saveSettings(validSettings)).toBe(false);
  });

  it("TC-075 rejects an invalid settings payload before touching storage", () => {
    const storage = { setItem: vi.fn() };
    vi.stubGlobal("window", { localStorage: storage });

    expect(saveSettings({ roles: "", technologies: "React", locations: "Argentina", mode: "invalid" })).toBe(false);
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it("TC-077 ignores unrelated storage events and applies same-key changes", () => {
    expect(getStorageEventValue("radar-laboral:v1:settings", { key: "other", newValue: "value" })).toBeNull();
    expect(getStorageEventValue("radar-laboral:v1:settings", { key: "radar-laboral:v1:settings", newValue: "value" })).toBe("value");
  });

  it("TC-078 resets saved and settings snapshots after localStorage.clear", () => {
    expect(getStorageEventValue("radar-laboral:v1:saved-jobs", { key: null, newValue: null })).toBe("[]");
    expect(getStorageEventValue("radar-laboral:v1:settings", { key: null, newValue: null })).toBe("null");
  });

  it("TC-092 reports a successful saved-job write", () => {
    const storage = { setItem: vi.fn() };
    vi.stubGlobal("window", { localStorage: storage });

    expect(updateSavedJob("job-092", true)).toBe(true);
    expect(storage.setItem).toHaveBeenCalledWith("radar-laboral:v1:saved-jobs", expect.stringContaining("job-092"));
  });

  it("TC-093 keeps saved state unchanged when the browser write fails", () => {
    const blockedStorage = { setItem: vi.fn(() => { throw new Error("storage blocked"); }) };
    vi.stubGlobal("window", { localStorage: blockedStorage });

    expect(updateSavedJob("job-093", true)).toBe(false);
    expect(blockedStorage.setItem).toHaveBeenCalledTimes(1);

    const workingStorage = { setItem: vi.fn() };
    vi.stubGlobal("window", { localStorage: workingStorage });
    expect(updateSavedJob("job-094", true)).toBe(true);
    expect(workingStorage.setItem.mock.calls[0]?.[1]).not.toContain("job-093");
  });
});
