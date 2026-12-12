import { useState } from "react";

export default function ChatInput({ onSend, onStop, isStreaming, disabled }) {
  const [text, setText] = useState("");

  function submit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText("");
  }

  function handleKeyDown(e) {
    // Enter sends; Shift+Enter makes a new line.
    if (e.key === "Enter" && !e.shiftKey) submit(e);
  }

  return (
    <form onSubmit={submit} className="flex gap-2 border-t border-slate-200 bg-white p-3">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type a message… (Enter to send, Shift+Enter for a new line)"
        rows={2}
        maxLength={4000}
        disabled={disabled}
        className="flex-1 resize-none rounded-xl border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none disabled:bg-slate-100"
      />
      {isStreaming ? (
        <button type="button" onClick={onStop} className="rounded-xl bg-slate-700 px-4 font-medium text-white hover:bg-slate-800">
          Stop
        </button>
      ) : (
        <button
          type="submit"
          disabled={disabled || !text.trim()}
          className="rounded-xl bg-indigo-600 px-4 font-medium text-white hover:bg-indigo-700 disabled:opacity-40"
        >
          Send
        </button>
      )}
    </form>
  );
}
