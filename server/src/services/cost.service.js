// Turns token counts into money.
//
//   cost = (inputTokens  × input price  / 1,000,000)
//        + (outputTokens × output price / 1,000,000)
//
// Output tokens usually cost more than input tokens: generating text is more
// work for the model than reading it.

import { getPricing } from "../config/pricing.js";

/**
 * @param {{ inputTokens: number, outputTokens: number }} usage
 * @param {{ input: number, output: number }} rate  USD per 1M tokens
 * @returns {number} USD, rounded to 8 decimals (tiny numbers are normal here)
 */
export function calculateCost({ inputTokens = 0, outputTokens = 0 }, rate) {
  const usd = (inputTokens * rate.input + outputTokens * rate.output) / 1_000_000;
  return Math.round(usd * 1e8) / 1e8;
}

/**
 * Both numbers for one reply, using that model's prices.
 * We SAVE these with the message: if prices change later, old messages keep
 * the cost they really had (like a bill, which never changes afterwards).
 */
export function costForReply(model, usage) {
  const pricing = getPricing(model);
  return {
    actualUsd: calculateCost(usage, pricing.actual),
    estimatedUsd: calculateCost(usage, pricing.reference),
  };
}
