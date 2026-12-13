import { describe, expect, it } from "vitest";
import { fixtureJobs } from "./fixtures";
import { feedPage, feedPageSize } from "./list-projection";

describe("catalog list projection", () => {
  it("TC-224 omits descriptions and other detail fields even on short posts", () => {
    const job = fixtureJobs[0];
    const [post] = feedPage([job]).jobs;
    expect(post).not.toHaveProperty("description");
    expect(post).not.toHaveProperty("tags");
    expect(post.title).toBe(job.title);
  });

  it("TC-225 pages without mutating or serializing the rest of the catalog", () => {
    const jobs = Array.from({ length: 28 }, (_, index) => ({
      ...fixtureJobs[0], id: String(index), description: "x".repeat(500),
    }));
    const first = feedPage(jobs);
    expect(first.count).toBe(28);
    expect(first.jobs).toHaveLength(feedPageSize);
    const second = feedPage(jobs, feedPageSize);
    const last = feedPage(jobs, 2 * feedPageSize);
    expect([...first.jobs, ...second.jobs, ...last.jobs].map(job => job.id)).toEqual(jobs.map(job => job.id));
    expect(feedPage(jobs, 28).jobs).toEqual([]);
    expect(jobs[1].description).toHaveLength(500);
  });
});
