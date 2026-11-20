import { describe, expect, it } from "vitest";
import { fixtureJobs } from "./fixtures";
import { listDescriptionLimit, toListJob, toListJobs } from "./list-projection";

describe("catalog list projection", () => {
  it("TC-224 preserves short descriptions and truncates long descriptions", () => {
    const short = fixtureJobs[0];
    const long = { ...short, description: "x".repeat(listDescriptionLimit + 40) };

    expect(toListJob(short)).toBe(short);
    const projected = toListJob(long);
    expect(projected.description).toHaveLength(listDescriptionLimit);
    expect(projected.description.endsWith("…")).toBe(true);
  });

  it("TC-225 projects every catalog item without changing the source array", () => {
    const jobs = [fixtureJobs[0], { ...fixtureJobs[1], description: "y".repeat(listDescriptionLimit + 2) }];
    const projected = toListJobs(jobs);
    expect(projected).toHaveLength(2);
    expect(jobs[1].description).toHaveLength(listDescriptionLimit + 2);
    expect(projected[1].description).toHaveLength(listDescriptionLimit);
  });
});
