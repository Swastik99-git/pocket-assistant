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

        {message.stopped && <p className="mt-1 text-xs text-amber-600">Stopped</p>}
        {message.meta?.truncated && (
          <p className="mt-1 text-xs text-amber-600">Answer was cut off (hit the length limit)</p>
        )}
        {message.meta?.usage && (
          <p className="mt-1 text-xs text-slate-400">
            {message.meta.usage.prompt_tokens} in · {message.meta.usage.completion_tokens} out tokens
          </p>
        )}
      </div>
    </div>
  );
}
