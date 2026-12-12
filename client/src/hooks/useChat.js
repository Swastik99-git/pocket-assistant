// All chat logic lives here; components only display state and call send()/stop().

import { useRef, useState } from "react";
import { streamChat } from "../api/streamChat.js";

export function useChat() {
  const [messages, setMessages] = useState([]); // [{ role, content, meta? }]
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  async function send(text) {
    const content = text.trim();
    if (!content || isStreaming) return;

    setError(null);
    const history = [...messages, { role: "user", content }];
    // Show the user's message + an empty assistant bubble that fills as text streams in.
    setMessages([...history, { role: "assistant", content: "", pending: true }]);
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamChat(
        "/api/chat",
        { messages: history.map(({ role, content }) => ({ role, content })) },
        {
          signal: controller.signal,
          onEvent: (event, data) => {
            if (event === "delta") {
              updateLast((m) => ({ ...m, content: m.content + data.text }));
            } else if (event === "done") {
              updateLast((m) => ({ ...m, pending: false, meta: data }));
            } else if (event === "error") {
              throw new Error(data.error);
            }
          },
        }
      );
    } catch (err) {
      if (controller.signal.aborted) {
        updateLast((m) => ({ ...m, pending: false, stopped: true }));
      } else {
        setError(err.message);
        // Roll back: remove the failed exchange so the user can retry cleanly.
        setMessages(messages);
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  }

  function stop() {
    abortRef.current?.abort();
  }

  function updateLast(change) {
    setMessages((prev) => [...prev.slice(0, -1), change(prev.at(-1))]);
  }

  return { messages, isStreaming, error, send, stop };
}
