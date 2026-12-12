import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble.jsx";
import ChatInput from "./ChatInput.jsx";

export default function ChatWindow({ messages, isStreaming, error, onSend, onStop, disabled, emptyText }) {
  const bottomRef = useRef(null);

  // Keep the newest text in view while it streams in.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <p className="mt-20 text-center text-slate-400">{emptyText ?? "Say hello to start chatting."}</p>
        )}
        {messages.map((m, i) => (
          <MessageBubble key={m._id ?? i} message={m} />
        ))}
        <div ref={bottomRef} />
      </div>

      {error && (
        <div className="mx-4 mb-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200">{error}</div>
      )}

      <ChatInput onSend={onSend} onStop={onStop} isStreaming={isStreaming} disabled={disabled} />
    </div>
  );
}
