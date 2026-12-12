// All logic for ONE conversation: load its messages, send, stream, stop.
// Components only display state and call send()/stop().

import { useEffect, useRef, useState } from "react";
import { api } from "../api/client.js";
import { streamChat } from "../api/streamChat.js";

/**
 * @param {string | null} conversationId  null = nothing selected yet
 * @param {object} options
 * @param {() => Promise<{ _id: string }>} options.createConversation  creates one if none is selected
 * @param {(id: string) => void} options.onCreated  called with the new id, so the app can select it
 * @param {() => void} options.onSaved  called after a reply is saved (to refresh the sidebar)
 */
export function useChat(conversationId, { createConversation, onCreated, onSaved }) {
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);
  const skipLoadFor = useRef(null); // id we just created ourselves: nothing to load

  // Load messages whenever the selected conversation changes.
  useEffect(() => {
    // We just created this chat in send() and its stream is running: don't abort or reload.
    if (conversationId && skipLoadFor.current === conversationId) {
      skipLoadFor.current = null;
      return;
    }
    abortRef.current?.abort(); // switching chats stops any running stream
    setError(null);
    if (!conversationId) return setMessages([]);

    let cancelled = false; // ignore the answer if the user switched again meanwhile
    setIsLoading(true);
    api(`/api/conversations/${conversationId}`)
      .then((c) => !cancelled && setMessages(c.messages))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setIsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  async function send(text) {
    const content = text.trim();
    if (!content || isStreaming) return;
    setError(null);

    const previous = messages;
    setMessages([...previous, { role: "user", content }, { role: "assistant", content: "", pending: true }]);
    setIsStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      let id = conversationId;
      if (!id) {
        const created = await createConversation();
        id = created._id;
        skipLoadFor.current = id; // set BEFORE selecting it (see the effect above)
        onCreated?.(id);
      }

      await streamChat(`/api/conversations/${id}/messages`, { content }, {
        signal: controller.signal,
        onEvent: (event, data) => {
          if (event === "delta") updateLast((m) => ({ ...m, content: m.content + data.text }));
          if (event === "done") updateLast(() => data.message); // swap in the saved message
          if (event === "error") throw new Error(data.error);
        },
      });
      onSaved?.();
    } catch (err) {
      if (controller.signal.aborted) {
        // Stopped replies are not saved on the server, so mark them clearly.
        updateLast((m) => ({ ...m, pending: false, stopped: true }));
      } else {
        setError(err.message);
        setMessages(previous); // roll back the failed exchange so the user can retry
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

  return { messages, isStreaming, isLoading, error, send, stop };
}
