import { describe, it, expect } from "vitest";
import { calculateCost, costForReply } from "../src/services/cost.service.js";

describe("calculateCost", () => {
  const rate = { input: 0.1, output: 0.4 }; // USD per 1M tokens

  it("charges input and output tokens at their own rates", () => {
    expect(calculateCost({ inputTokens: 1_000_000, outputTokens: 1_000_000 }, rate)).toBe(0.5);
  });

  it("handles small, real-world numbers", () => {
    // 61 × 0.1 / 1M + 25 × 0.4 / 1M = 0.0000061 + 0.00001
    expect(calculateCost({ inputTokens: 61, outputTokens: 25 }, rate)).toBeCloseTo(0.0000161, 10);
  });

  it("is zero for free models and for missing usage", () => {
    expect(calculateCost({ inputTokens: 5000, outputTokens: 5000 }, { input: 0, output: 0 })).toBe(0);
    expect(calculateCost({}, rate)).toBe(0);
  });
});

describe("costForReply", () => {
  it("returns $0 actually paid but a non-zero estimate for the local model", () => {
    const cost = costForReply("llama3.2:3b", { inputTokens: 1000, outputTokens: 1000 });
    expect(cost.actualUsd).toBe(0);
    expect(cost.estimatedUsd).toBeGreaterThan(0);
  });

  it("uses default pricing for unknown models", () => {
    const cost = costForReply("some-new-model", { inputTokens: 1000, outputTokens: 0 });
    expect(cost.estimatedUsd).toBeGreaterThan(0);
  });
});
