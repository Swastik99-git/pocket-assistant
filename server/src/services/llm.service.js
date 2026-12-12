// The ONLY file that talks to the LLM provider.
// Routes call streamReply(); they never touch the openai package directly.
// If we switch provider or add caching/logging later, only this file changes.

import OpenAI from "openai";
import { env } from "../config/env.js";

const client = new OpenAI({
  baseURL: env.LLM_BASE_URL,
  apiKey: env.LLM_API_KEY,
});

// The server decides the assistant's personality, not the browser.
const SYSTEM_PROMPT =
  "You are Pocket Assistant, a friendly and concise helper. Keep answers short unless asked for detail.";

/**
 * Streams a reply token by token.
 *
 * @param {{ role: "user" | "assistant", content: string }[]} messages  conversation so far
 * @param {object} options
 * @param {AbortSignal} [options.signal]  lets the caller cancel (e.g. the user closed the tab)
 * @param {() => void} [options.onStart]  called once the AI has accepted the request
 * @param {(text: string) => void} [options.onDelta]  called for every new piece of text
 * @returns {Promise<{ reply: string, truncated: boolean, usage: object | null, model: string }>}
 */
export async function streamReply(messages, { signal, onStart, onDelta } = {}) {
  // Errors like "Ollama not running" or "wrong model" are thrown HERE,
  // before onStart, so the route can still answer with a normal JSON error.
  const stream = await client.chat.completions.create(
    {
      model: env.LLM_MODEL,
      max_tokens: 1000,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      stream: true,
      stream_options: { include_usage: true }, // ask for token counts in the last chunk
    },
    { signal }
  );

  onStart?.();

  let reply = "";
  let finishReason = null;
  let usage = null;
  let model = env.LLM_MODEL;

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
    if (chunk.model) model = chunk.model;
  }

  return { reply, truncated: finishReason === "length", usage, model };
}
