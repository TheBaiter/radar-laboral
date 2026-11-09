import { describe, expect, it } from "vitest";
import { demoDataset, demoJobInputSchema } from "./demo";

describe("demo dataset", () => {
  it("TC-004 loads a validated deterministic snapshot", () => {
    expect(demoDataset.mode).toBe("demo");
    expect(demoDataset.jobs).toHaveLength(5);
    expect(demoDataset.jobs.every((job) => job.isFixture)).toBe(true);
  });

  it("TC-005 accepts the minimum agent payload and rejects an invalid URL", () => {
    const valid = demoJobInputSchema.safeParse({
      externalId: "agent-001",
      source: "greenhouse",
      sourceLabel: "Greenhouse",
      title: "Frontend Engineer",
      company: "Example Co",
      url: "https://example.com/jobs/agent-001",
    });
    const invalid = demoJobInputSchema.safeParse({
      externalId: "agent-002",
      source: "greenhouse",
      sourceLabel: "Greenhouse",
      title: "Frontend Engineer",
      company: "Example Co",
      url: "not-a-url",
    });

    expect(valid.success).toBe(true);
    expect(invalid.success).toBe(false);
  });
});
