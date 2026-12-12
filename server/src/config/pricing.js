// Token prices, in US dollars per 1 MILLION tokens.
//
// "actual"    = what you really pay. ₹0 for Ollama and free tiers.
// "reference" = an EXAMPLE paid-API rate, so the meter can show what the same
//               tokens would cost on a paid provider. These are learning
//               examples, not quotes: check the provider's pricing page and
//               edit them before relying on the numbers.

export const PRICING = {
  "llama3.2:3b": {
    actual: { input: 0, output: 0 },
    reference: { input: 0.1, output: 0.4 }, // example rate for a small hosted model
  },
};

// Used for any model not listed above.
export const DEFAULT_PRICING = {
  actual: { input: 0, output: 0 },
  reference: { input: 0.1, output: 0.4 },
};

// For showing rupees next to dollars. Exchange rates change: edit as needed.
export const USD_TO_INR = 85;

export function getPricing(model) {
  return PRICING[model] ?? DEFAULT_PRICING;
}
