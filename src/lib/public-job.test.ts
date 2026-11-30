import { describe, expect, it } from "vitest";
import { MAX_DESCRIPTION, NEW_FOR_MS, toPublicJob } from "./public-job";

const NOW = Date.parse("2026-11-30T12:00:00Z");
const minutesAgo = (m: number) => new Date(NOW - m * 60_000).toISOString();
const row = (extra: Record<string, unknown> = {}) => ({
  slug: "kassir-1",
  title: "Kassir",
  company: "Bravo",
  location: "Nəsimi",
  description: "Növbəli iş.",
  status: "active",
  created_at: minutesAgo(30),
  ...extra,
});

describe("toPublicJob", () => {
  it("returns exactly the public fields, nothing secret", () => {
    const job = toPublicJob(row({ criteria: [{ priority: 5 }], questions: [], id: "uuid", application_count: 3 }), NOW);
    expect(job).toEqual({
      slug: "kassir-1",
      title: "Kassir",
      company: "Bravo",
      location: "Nəsimi",
      description: "Növbəli iş.",
      createdAt: minutesAgo(30),
      isNew: false,
    });
    expect(Object.keys(job!).sort()).toEqual(["company", "createdAt", "description", "isNew", "location", "slug", "title"]);
  });

  it("marks a job posted a few minutes ago as new", () => {
    expect(toPublicJob(row({ created_at: minutesAgo(3) }), NOW)?.isNew).toBe(true);
  });

  it("is no longer new at exactly 10 minutes", () => {
    expect(toPublicJob(row({ created_at: new Date(NOW - NEW_FOR_MS).toISOString() }), NOW)?.isNew).toBe(false);
  });

  it("an unreadable date is simply not new (no crash)", () => {
    expect(toPublicJob(row({ created_at: "dünən" }), NOW)?.isNew).toBe(false);
  });

  it("hides paused and closed jobs", () => {
    expect(toPublicJob(row({ status: "paused" }), NOW)).toBeNull();
    expect(toPublicJob(row({ status: "closed" }), NOW)).toBeNull();
  });

  it("refuses rows without a slug or a title, and non-objects", () => {
    expect(toPublicJob(row({ slug: "" }), NOW)).toBeNull();
    expect(toPublicJob(row({ title: undefined }), NOW)).toBeNull();
    expect(toPublicJob(null, NOW)).toBeNull();
    expect(toPublicJob("Kassir", NOW)).toBeNull();
  });

  it("fills missing company, location and description with empty text", () => {
    const job = toPublicJob({ slug: "x", title: "Kuryer", created_at: minutesAgo(1) }, NOW);
    expect(job).toMatchObject({ company: "", location: "", description: "" });
  });

  it("shortens a long description and marks the cut", () => {
    const long = "Marketdə kassir. ".repeat(20);
    const { description } = toPublicJob(row({ description: long }), NOW)!;
    expect(description.length).toBeLessThanOrEqual(MAX_DESCRIPTION);
    expect(description.endsWith("…")).toBe(true);
    expect(long.startsWith(description.slice(0, 100))).toBe(true);
  });

  it("leaves a description of exactly the limit untouched", () => {
    const exact = "a".repeat(MAX_DESCRIPTION);
    expect(toPublicJob(row({ description: exact }), NOW)?.description).toBe(exact);
  });
});
