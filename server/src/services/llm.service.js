// The ONLY file that talks to the LLM provider.
// Routes call generateReply(); they never touch the openai package directly.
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
 * @param {{ role: "user" | "assistant", content: string }[]} messages  the conversation so far
 * @returns {Promise<{ reply: string, truncated: boolean, usage: object, model: string }>}
 */
export async function generateReply(messages) {
  const response = await client.chat.completions.create({
    model: env.LLM_MODEL,
    max_tokens: 1000,
    messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
  });

  const choice = response.choices[0];

  return {
    reply: choice.message.content,
    truncated: choice.finish_reason === "length", // true = the answer was cut off
    usage: response.usage,
    model: response.model,
  };
}
