export default function Sidebar({ conversations, activeId, onSelect, onNew, onDelete, onShowUsage, showingUsage, error }) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="p-3">
        <button
          onClick={onNew}
          className="w-full rounded-xl bg-indigo-600 px-3 py-2 font-medium text-white hover:bg-indigo-700"
        >
          + New chat
        </button>
      </div>

      {error && <p className="mx-3 mb-2 text-xs text-red-600">{error}</p>}

      <nav className="flex-1 space-y-1 overflow-y-auto px-2 pb-3">
        {conversations.length === 0 && <p className="px-2 text-sm text-slate-400">No chats yet.</p>}
        {conversations.map((c) => (
          <div
            key={c._id}
            className={`group flex items-center rounded-lg ${c._id === activeId && !showingUsage ? "bg-indigo-50" : "hover:bg-slate-100"}`}
          >
            <button
              onClick={() => onSelect(c._id)}
              className="flex-1 truncate px-3 py-2 text-left text-sm text-slate-700"
              title={c.title}
            >
              {c.title}
            </button>
            <button
              onClick={() => onDelete(c._id)}
              className="px-2 text-slate-400 opacity-0 hover:text-red-600 group-hover:opacity-100"
              aria-label={`Delete ${c.title}`}
            >
              ✕
            </button>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3">
        <button
          onClick={onShowUsage}
          className={`w-full rounded-lg px-3 py-2 text-left text-sm ${showingUsage ? "bg-indigo-50 font-medium text-indigo-700" : "text-slate-600 hover:bg-slate-100"}`}
        >
          📊 Usage & cost
        </button>
      </div>
    </aside>
  );
}
