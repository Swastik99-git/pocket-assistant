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

  // settings = { persona, modelId } chosen before the first message
  async function create(settings) {
    const conversation = await api("/api/conversations", { method: "POST", body: settings });
    setConversations((prev) => [conversation, ...prev]);
    return conversation;
  }

  async function update(id, changes) {
    const updated = await api(`/api/conversations/${id}`, { method: "PATCH", body: changes });
    setConversations((prev) => prev.map((c) => (c._id === id ? { ...c, ...updated } : c)));
    return updated;
  }

  async function remove(id) {
    await api(`/api/conversations/${id}`, { method: "DELETE" });
    setConversations((prev) => prev.filter((c) => c._id !== id));
  }

  return { conversations, error, refresh, create, update, remove };
}
