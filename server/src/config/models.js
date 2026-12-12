// Which models the user can pick, and how to reach each one.
//
// Every provider here speaks the same OpenAI-compatible API, so the only
// differences are the URL, the key and the model name. Cloud providers only
// appear if their (free) API key is set in .env.

import { env } from "./env.js";

const providers = [
  {
    id: "default",
    label: "Local (Ollama)",
    baseURL: env.LLM_BASE_URL,
    apiKey: env.LLM_API_KEY,
    models: [env.LLM_MODEL],
  },
  env.GROQ_API_KEY && {
    id: "groq",
    label: "Groq (free tier)",
    baseURL: "https://api.groq.com/openai/v1",
    apiKey: env.GROQ_API_KEY,
    models: env.GROQ_MODELS, // check console.groq.com for current model names
  },
  env.GEMINI_API_KEY && {
    id: "gemini",
    label: "Gemini (free tier)",
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
    apiKey: env.GEMINI_API_KEY,
    models: env.GEMINI_MODELS, // check ai.google.dev for current model names
  },
].filter(Boolean);

// One flat list: [{ id: "groq:llama-3.3-70b-versatile", model, provider, label }]
export const MODELS = providers.flatMap((p) =>
  p.models.map((model) => ({
    id: `${p.id}:${model}`,
    model,
    provider: p,
    label: `${model} · ${p.label}`,
  }))
);

export const DEFAULT_MODEL_ID = MODELS[0].id;

export function findModel(id) {
  return MODELS.find((m) => m.id === id);
}
