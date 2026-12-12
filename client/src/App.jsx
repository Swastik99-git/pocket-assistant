import { useState } from "react";
import { useConversations } from "./hooks/useConversations.js";
import { useChat } from "./hooks/useChat.js";
import Sidebar from "./components/Sidebar.jsx";
import ChatWindow from "./components/ChatWindow.jsx";
import UsagePanel from "./components/UsagePanel.jsx";
import { formatUsd, sumUsage } from "./utils/format.js";

export default function App() {
  const { conversations, error: listError, refresh, create, remove } = useConversations();
  const [activeId, setActiveId] = useState(null);
  const [view, setView] = useState("chat"); // "chat" | "usage"

  const chat = useChat(activeId, {
    // First message with no chat selected: create one, then select it.
    createConversation: create,
    onCreated: setActiveId,
    onSaved: refresh, // the title and order may have changed
  });

  function openChat(id) {
    setActiveId(id);
    setView("chat");
  }

  const chatTotals = sumUsage(chat.messages);

  async function handleDelete(id) {
    if (!window.confirm("Delete this chat? This cannot be undone.")) return;
    await remove(id);
    if (id === activeId) setActiveId(null);
  }

  return (
    <div className="flex h-screen">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={openChat}
        onNew={() => openChat(null)}
        onDelete={handleDelete}
        onShowUsage={() => setView("usage")}
        showingUsage={view === "usage"}
        error={listError}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
          <h1 className="text-lg font-semibold text-slate-800">{view === "usage" ? "Usage & cost" : "Pocket Assistant"}</h1>
          {view === "chat" && chatTotals.inputTokens > 0 && (
            <p className="text-xs text-slate-500" title="Totals for this chat">
              This chat: {(chatTotals.inputTokens + chatTotals.outputTokens).toLocaleString("en-IN")} tokens · paid{" "}
              {formatUsd(chatTotals.actualUsd)} · est. {formatUsd(chatTotals.estimatedUsd)}
            </p>
          )}
        </header>
        <main className="min-h-0 flex-1">
          {view === "usage" ? (
            <UsagePanel />
          ) : (
          <ChatWindow
            messages={chat.messages}
            isStreaming={chat.isStreaming}
            error={chat.error}
            onSend={chat.send}
            onStop={chat.stop}
            disabled={chat.isLoading}
            emptyText={chat.isLoading ? "Loading…" : "Say hello to start a new chat."}
          />
          )}
        </main>
      </div>
    </div>
  );
}
