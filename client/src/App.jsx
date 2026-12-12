import { useState } from "react";
import { useConversations } from "./hooks/useConversations.js";
import { useChat } from "./hooks/useChat.js";
import Sidebar from "./components/Sidebar.jsx";
import ChatWindow from "./components/ChatWindow.jsx";

export default function App() {
  const { conversations, error: listError, refresh, create, remove } = useConversations();
  const [activeId, setActiveId] = useState(null);

  const chat = useChat(activeId, {
    // First message with no chat selected: create one, then select it.
    createConversation: create,
    onCreated: setActiveId,
    onSaved: refresh, // the title and order may have changed
  });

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
        onSelect={setActiveId}
        onNew={() => setActiveId(null)}
        onDelete={handleDelete}
        error={listError}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-slate-200 bg-white px-4 py-3">
          <h1 className="text-lg font-semibold text-slate-800">Pocket Assistant</h1>
        </header>
        <main className="min-h-0 flex-1">
          <ChatWindow
            messages={chat.messages}
            isStreaming={chat.isStreaming}
            error={chat.error}
            onSend={chat.send}
            onStop={chat.stop}
            disabled={chat.isLoading}
            emptyText={chat.isLoading ? "Loading…" : "Say hello to start a new chat."}
          />
        </main>
      </div>
    </div>
  );
}
