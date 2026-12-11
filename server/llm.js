// One place that creates the LLM client, so every script shares the same setup.
// Later this grows into src/services/llm.service.js.

import OpenAI from "openai";

export const client = new OpenAI({
  baseURL: process.env.LLM_BASE_URL,
  apiKey: process.env.LLM_API_KEY,
});

export const MODEL = process.env.LLM_MODEL;
