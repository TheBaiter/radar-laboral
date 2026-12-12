import { expect, it } from "vitest";
import { POST } from "./route";
import manifest from "../../../../../package.json";

it("retires acquisition from HTTP and npm entry points", () => {
  expect(POST().status).toBe(410);
  expect(manifest.scripts).not.toHaveProperty("collect");
  expect(manifest.scripts).not.toHaveProperty("scrape:jobposting");
});
