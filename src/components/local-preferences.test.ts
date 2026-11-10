import { afterEach, describe, expect, it, vi } from "vitest";
import { getStorageEventValue, updateSavedJob } from "./local-preferences";

afterEach(() => vi.unstubAllGlobals());

describe("saved offer browser state", () => {
  it("TC-073 applies saved-offer storage events and ignores unrelated keys", () => {
    expect(getStorageEventValue("radar-laboral:v1:saved-jobs", { key: "other", newValue: "value" })).toBeNull();
    expect(getStorageEventValue("radar-laboral:v1:saved-jobs", { key: "radar-laboral:v1:saved-jobs", newValue: '["job-1"]' })).toBe('["job-1"]');
    expect(getStorageEventValue("radar-laboral:v1:saved-jobs", { key: null, newValue: null })).toBe("[]");
  });

  it("TC-074 writes a saved offer without claiming remote persistence", () => {
    const storage = { setItem: vi.fn() };
    vi.stubGlobal("window", { localStorage: storage });
    updateSavedJob("job-1", true);
    expect(storage.setItem).toHaveBeenCalledWith("radar-laboral:v1:saved-jobs", '["job-1"]');
  });
});

