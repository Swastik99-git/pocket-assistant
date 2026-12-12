// The ONLY file that talks to LLM providers.
// Routes call streamReply(); they never touch the openai package directly.
// If we switch provider or add caching/logging later, only this file changes.

import OpenAI from "openai";

// One client per provider, created the first time it's needed, then reused.
const clients = new Map();

function getClient(provider) {
  if (!clients.has(provider.id)) {
    clients.set(provider.id, new OpenAI({ baseURL: provider.baseURL, apiKey: provider.apiKey }));
  }
  return clients.get(provider.id);
}

/**
 * Streams a reply token by token.
 *
 * @param {{ role: "user" | "assistant", content: string }[]} messages  conversation so far
 * @param {object} options
 * @param {{ model: string, provider: object }} options.model  an entry from config/models.js
 * @param {{ systemPrompt: string, temperature: number }} options.persona  from config/personas.js
 * @param {AbortSignal} [options.signal]  lets the caller cancel (e.g. the user closed the tab)
 * @param {() => void} [options.onStart]  called once the AI has accepted the request
 * @param {(text: string) => void} [options.onDelta]  called for every new piece of text
 * @returns {Promise<{ reply: string, truncated: boolean, usage: object | null, model: string }>}
 */
export async function streamReply(messages, { model, persona, signal, onStart, onDelta }) {
  // Errors like "Ollama not running" or "wrong model" are thrown HERE,
  // before onStart, so the route can still answer with a normal JSON error.
  const stream = await getClient(model.provider).chat.completions.create(
    {
      model: model.model,
      max_tokens: 1000,
      temperature: persona.temperature,
      messages: [{ role: "system", content: persona.systemPrompt }, ...messages],
      stream: true,
      stream_options: { include_usage: true }, // ask for token counts in the last chunk
    },
    { signal }
  );

  onStart?.();

  let reply = "";
  let finishReason = null;
  let usage = null;

  // Each chunk carries a tiny piece of the answer in choices[0].delta.content.
  for await (const chunk of stream) {
    const choice = chunk.choices[0];
    const text = choice?.delta?.content;
    if (text) {
      reply += text;
      onDelta?.(text);
    }
    if (choice?.finish_reason) finishReason = choice.finish_reason;
    if (chunk.usage) usage = chunk.usage; // arrives in the final chunk
  }

  return { reply, truncated: finishReason === "length", usage, model: model.model };
}
