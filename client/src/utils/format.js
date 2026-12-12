// Money and number formatting. AI costs per message are TINY (fractions of a
// cent), so normal 2-decimal formatting would show $0.00 for everything.

const USD_TO_INR = 85; // keep in sync with server/src/config/pricing.js (approximate)

export function formatUsd(usd = 0) {
  if (usd === 0) return "$0";
  if (usd < 0.000001) return "<$0.000001";
  if (usd < 0.01) return "$" + usd.toFixed(6);
  return "$" + usd.toFixed(4);
}

export function formatInr(usd = 0, rate = USD_TO_INR) {
  const inr = usd * rate;
  if (inr === 0) return "₹0";
  if (inr < 0.0001) return "<₹0.0001";
  if (inr < 1) return "₹" + inr.toFixed(4);
  return "₹" + inr.toFixed(2);
}

export function formatNumber(n = 0) {
  return n.toLocaleString("en-IN"); // 1,23,456 style
}

// Adds up tokens and cost for a list of messages (e.g. the open chat).
export function sumUsage(messages) {
  return messages.reduce(
    (t, m) => ({
      inputTokens: t.inputTokens + (m.usage?.inputTokens ?? 0),
      outputTokens: t.outputTokens + (m.usage?.outputTokens ?? 0),
      actualUsd: t.actualUsd + (m.cost?.actualUsd ?? 0),
      estimatedUsd: t.estimatedUsd + (m.cost?.estimatedUsd ?? 0),
    }),
    { inputTokens: 0, outputTokens: 0, actualUsd: 0, estimatedUsd: 0 }
  );
}
