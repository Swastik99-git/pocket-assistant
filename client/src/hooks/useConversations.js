// The list of saved conversations shown in the sidebar.

import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client.js";

export function useConversations() {
  const [conversations, setConversations] = useState([]);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      setConversations(await api("/api/conversations"));
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function create() {
    const conversation = await api("/api/conversations", { method: "POST" });
    setConversations((prev) => [conversation, ...prev]);
    return conversation;
  }

  async function remove(id) {
    await api(`/api/conversations/${id}`, { method: "DELETE" });
    setConversations((prev) => prev.filter((c) => c._id !== id));
  }

  return { conversations, error, refresh, create, remove };
}
