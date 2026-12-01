import { describe, expect, it } from "vitest";
import { listVerifiedAtsBoards, resolveVerifiedAtsBoard } from "./verified-ats-boards";

describe("registro de tableros ATS verificados", () => {
  it("TC-211 exposes active boards with verification provenance and dates", () => {
    const boards = listVerifiedAtsBoards();
    expect(boards.filter((board) => board.active).map((board) => board.id)).toEqual([
      "gitlab", "asana", "caseware", "linear", "vercel", "notion", "ramp", "teamsnap", "anchorage", "binance", "includedhealth",
    ]);
    expect(boards.find((board) => board.id === "stripe")).toMatchObject({ active: false, statusReason: expect.stringContaining("4 MB") });
    expect(boards.find((board) => board.id === "datadog")).toMatchObject({ active: false, statusReason: expect.stringContaining("4 MB") });
    expect(boards.every((board) => board.verificationSource.startsWith("https://") && /^2026-11-(19|30)$/.test(board.verifiedOn))).toBe(true);
  });

  it("TC-212 resolves active aliases and rejects unknown or inactive boards", () => {
    expect(resolveVerifiedAtsBoard("gitlab")).toEqual({ source: "greenhouse", board: "gitlab" });
    expect(resolveVerifiedAtsBoard("asana")).toEqual({ source: "greenhouse", board: "asana" });
    expect(() => resolveVerifiedAtsBoard("missing")).toThrow("inexistente");
    expect(() => resolveVerifiedAtsBoard("stripe")).toThrow("inactivo");
  });

  it("TC-246 resolves the expanded verified board registry without changing provider boundaries", () => {
    expect(resolveVerifiedAtsBoard("vercel")).toEqual({ source: "greenhouse", board: "vercel" });
    expect(resolveVerifiedAtsBoard("notion")).toEqual({ source: "ashby", board: "notion" });
    expect(resolveVerifiedAtsBoard("ramp")).toEqual({ source: "ashby", board: "ramp" });
    expect(resolveVerifiedAtsBoard("includedhealth")).toEqual({ source: "lever", board: "includedhealth" });
    expect(() => resolveVerifiedAtsBoard("datadog")).toThrow("inactivo");
  });
});
