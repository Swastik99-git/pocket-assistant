import { formatUsd } from "../utils/format.js";

export default function MessageBubble({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2 whitespace-pre-wrap leading-relaxed ${
          isUser ? "bg-indigo-600 text-white" : "bg-white text-slate-800 shadow-sm ring-1 ring-slate-200"
        }`}
      >
        {message.content || (message.pending && <span className="animate-pulse text-slate-400">Thinking…</span>)}
        {message.pending && message.content && <span className="ml-0.5 animate-pulse">▍</span>}

        {message.stopped && <p className="mt-1 text-xs text-amber-600">Stopped (not saved)</p>}
        {message.truncated && <p className="mt-1 text-xs text-amber-600">Answer was cut off (hit the length limit)</p>}
        {message.usage && (
          <p className="mt-1 text-xs text-slate-400" title="Paid-rate estimate uses example rates from server/src/config/pricing.js">
            {message.model && <>{message.model} · </>}
            {message.usage.inputTokens} in · {message.usage.outputTokens} out
            {message.cost && (
              <>
                {" "}· paid {formatUsd(message.cost.actualUsd)} · est. {formatUsd(message.cost.estimatedUsd)}
              </>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
