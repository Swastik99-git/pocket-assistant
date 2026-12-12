import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { formatInr, formatNumber, formatUsd } from "../utils/format.js";

function Stat({ label, value, sub }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-800">{value}</p>
      {sub && <p className="text-xs text-slate-400">{sub}</p>}
    </div>
  );
}

export default function UsagePanel() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api("/api/usage").then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="p-6 text-red-600">{error}</p>;
  if (!data) return <p className="p-6 text-slate-400">Loading usage…</p>;

  const { totals, byModel, pricing, conversations } = data;
  const rate = pricing.usdToInr;

  return (
    <div className="h-full space-y-6 overflow-y-auto p-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Conversations" value={formatNumber(conversations)} sub={`${formatNumber(totals.replies)} AI replies`} />
        <Stat
          label="Tokens"
          value={formatNumber(totals.inputTokens + totals.outputTokens)}
          sub={`${formatNumber(totals.inputTokens)} in · ${formatNumber(totals.outputTokens)} out`}
        />
        <Stat label="Actually paid" value={formatInr(totals.actualUsd, rate)} sub={formatUsd(totals.actualUsd)} />
        <Stat
          label="At paid-API rates"
          value={formatInr(totals.estimatedUsd, rate)}
          sub={`${formatUsd(totals.estimatedUsd)} (example rates)`}
        />
      </div>

      <div className="rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 text-left text-slate-500">
            <tr>
              <th className="p-3">Model</th>
              <th className="p-3 text-right">Replies</th>
              <th className="p-3 text-right">Input tokens</th>
              <th className="p-3 text-right">Output tokens</th>
              <th className="p-3 text-right">Paid</th>
              <th className="p-3 text-right">Est. at paid rate</th>
            </tr>
          </thead>
          <tbody>
            {byModel.length === 0 && (
              <tr>
                <td colSpan={6} className="p-3 text-center text-slate-400">
                  No usage yet. Send a message first.
                </td>
              </tr>
            )}
            {byModel.map((m) => (
              <tr key={m.model} className="border-t border-slate-100">
                <td className="p-3 font-medium text-slate-700">{m.model}</td>
                <td className="p-3 text-right">{formatNumber(m.replies)}</td>
                <td className="p-3 text-right">{formatNumber(m.inputTokens)}</td>
                <td className="p-3 text-right">{formatNumber(m.outputTokens)}</td>
                <td className="p-3 text-right">{formatUsd(m.actualUsd)}</td>
                <td className="p-3 text-right">{formatUsd(m.estimatedUsd)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-500">
        Input tokens include the whole conversation history resent with every message (see Milestone 2), which is why
        they grow faster than output tokens. "At paid-API rates" uses example prices from{" "}
        <code>server/src/config/pricing.js</code>; ₹ uses an approximate rate of ₹{rate} per $1.
      </p>
    </div>
  );
}
