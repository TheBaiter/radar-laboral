import { describe, expect, it } from "vitest";
import { locationPreview } from "@/lib/jobs/list-projection";

describe("TC-READ location preview", () => {
  it.each([
    ["Córdoba, Córdoba, Argentina", "Córdoba, Córdoba, Argentina"],
    ["Brasil, Chile, Perú, Argentina", "Argentina"],
    ["Argentina, Chile, Perú, CHILE, argentina", "Argentina"],
    ["Argentina; Chile; Chile; Argentina", "Argentina"],
    ["Argentina, Bonaire, Sint Eustatius and Saba, Chile, Virgin Islands, British, Virgin Islands, U.S.", "Argentina"],
    ["Chile, Perú, Brasil, Uruguay", "Varias ubicaciones"],
  ])("summarizes %s", (location, expected) => {
    expect(locationPreview(location)).toBe(expected);
  });
});
