// Which models the user can pick, and how to reach each one.
//
// Every provider here speaks the same OpenAI-compatible API, so the only
// differences are the URL, the key and the model name. Cloud providers only
// appear if their (free) API key is set in .env.

import { env } from "./env.js";

// The default provider is Ollama on your PC, but in production (Render) it
// points at Groq, so name it after its URL instead of assuming "local".
function defaultLabel(baseURL) {
  if (/localhost|127\.0\.0\.1/.test(baseURL)) return "Local (Ollama)";
  if (baseURL.includes("groq.com")) return "Groq (free tier)";
  if (baseURL.includes("googleapis.com")) return "Gemini (free tier)";
  return "Default";
}

const providers = [
  {
    id: "default",
    label: defaultLabel(env.LLM_BASE_URL),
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

// One flat list: [{ id: "groq:qwen/qwen3.8-27b", model, provider, label }]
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
