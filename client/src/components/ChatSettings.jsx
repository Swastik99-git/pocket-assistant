// The persona + model pickers above the chat.
//
// Persona is chosen BEFORE a chat starts and then stays fixed: changing the
// system prompt halfway would confuse the conversation.
// Model can be switched any time, which is handy for comparing answers.

export default function ChatSettings({ options, persona, modelId, personaLocked, onChange }) {
  if (!options) return null;
  const current = options.personas.find((p) => p.id === persona);

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-2 text-sm">
      <label className="flex items-center gap-2 text-slate-500">
        Persona
        <select
          value={persona}
          disabled={personaLocked}
          onChange={(e) => onChange({ persona: e.target.value })}
          className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-slate-800 disabled:bg-slate-100 disabled:text-slate-500"
          title={personaLocked ? "Fixed for this chat. Start a new chat to pick another persona." : current?.description}
        >
          {options.personas.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex items-center gap-2 text-slate-500">
        Model
        <select
          value={modelId}
          onChange={(e) => onChange({ modelId: e.target.value })}
          className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-slate-800"
        >
          {/* A chat may use a model that's no longer configured (key removed). */}
          {!options.models.some((m) => m.id === modelId) && <option value={modelId}>{modelId} (unavailable)</option>}
          {options.models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </label>

      {current && <span className="text-xs text-slate-400">{current.description}</span>}
      {import.meta.env.DEV && options.models.length === 1 && ( // a setup tip for developers only, never shown on the live site
        <span className="text-xs text-slate-400">Add a free GROQ_API_KEY in server/.env to compare cloud models.</span>
      )}
    </div>
  );
}
