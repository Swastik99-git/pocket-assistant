// One place that turns ANY error into a clean JSON response.
// Rule: show users a helpful message, but never leak internal details
// (stack traces, keys, provider error bodies). Those go to the server log.

import { ZodError } from "zod";
import OpenAI from "openai";

export function errorHandler(err, req, res, next) {
  // 1. Bad input from the client → 400 Bad Request
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Invalid request",
      details: err.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
    });
  }

  // 1b. Body wasn't valid JSON at all (thrown by express.json())
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }

  // 2. Could not reach the AI server (Ollama not running, no internet...) → 503
  //    Checked BEFORE APIError, because APIConnectionError is a kind of APIError.
  if (err instanceof OpenAI.APIConnectionError) {
    console.error("[LLM] connection failed:", err.message);
    return res.status(503).json({ error: "AI service is unreachable. Is Ollama running?" });
  }

  // 3. Free-tier rate limit hit (Groq/Gemini) → 429
  if (err instanceof OpenAI.RateLimitError) {
    console.error("[LLM] rate limited:", err.message);
    return res.status(429).json({ error: "Too many AI requests right now. Please wait a moment." });
  }

  // 4. Any other error from the AI provider (wrong model name, bad key...) → 502
  if (err instanceof OpenAI.APIError) {
    console.error(`[LLM] provider error ${err.status}:`, err.message);
    return res.status(502).json({ error: "The AI service returned an error." });
  }

  // 5. Anything else is a bug in OUR code → 500
  console.error("[SERVER] unexpected error:", err);
  res.status(500).json({ error: "Something went wrong on our side." });
}
