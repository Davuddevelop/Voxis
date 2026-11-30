import { describe, expect, it } from "vitest";
import { SAMPLE_CRITERIA, SAMPLE_RESULT, SAMPLE_SENTENCES } from "./voice-sample";

describe("landing page sample", () => {
  it("shows what the real scoring produces: experience partial, shifts met, weekends not met", () => {
    expect(SAMPLE_RESULT.breakdown.map((b) => b.status)).toEqual(["partial", "met", "not_met"]);
  });

  it("scores 70 (medium): (4 * 4/6 + 5 + 0) / 11 = 69.7, rounded", () => {
    expect(SAMPLE_RESULT.score).toBe(70);
    expect(SAMPLE_RESULT.band).toBe("medium");
  });

  it("every criterion has exactly one sentence, and each quote really is in what the candidate says", () => {
    for (const criterion of SAMPLE_CRITERIA) {
      const sentences = SAMPLE_SENTENCES.filter((s) => s.criterionId === criterion.id);
      expect(sentences).toHaveLength(1);
      expect(sentences[0]!.text).toContain(sentences[0]!.evidence);
    }
  });
});
