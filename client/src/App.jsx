import { useChat } from "./hooks/useChat.js";
import ChatWindow from "./components/ChatWindow.jsx";

export default function App() {
  const { messages, isStreaming, error, send, stop } = useChat();

  return (
    <div className="mx-auto flex h-screen max-w-3xl flex-col">
      <header className="border-b border-slate-200 bg-white px-4 py-3">
        <h1 className="text-lg font-semibold text-slate-800">Pocket Assistant</h1>
      </header>
      <main className="min-h-0 flex-1">
        <ChatWindow messages={messages} isStreaming={isStreaming} error={error} onSend={send} onStop={stop} />
      </main>
    </div>
  );
}
