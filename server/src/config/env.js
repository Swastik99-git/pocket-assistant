// Reads and CHECKS environment variables once, at startup.
// If something is missing, the server refuses to start with a clear message,
// instead of crashing later in the middle of a user's request ("fail fast").

import { existsSync } from "node:fs";
import { z } from "zod";

// Development: read server/.env. Production (Render): there is no .env file;
// the variables come from the host's dashboard instead. Variables that are
// already set are never overwritten. Tests set their own (vitest.config.js).
if (process.env.NODE_ENV !== "test" && existsSync(".env")) {
  process.loadEnvFile(".env");
}

// "a,b , c" → ["a", "b", "c"]. Missing or empty → the fallback list.
// (Zod 4 gotcha: a .default() value SKIPS .transform(), so a string default
// would stay a string. Handling "missing" inside the transform avoids that.)
const commaList = (fallback) =>
  z
    .string()
    .optional()
    .transform((s) => {
      const items = (s ?? "").split(",").map((x) => x.trim()).filter(Boolean);
      return items.length ? items : fallback;
    });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(5000), // .env values are strings; coerce turns "5000" into 5000

  // Which websites may call this API from a browser (CORS). Comma-separated.
  // Production: your Vercel URL, e.g. https://pocket-assistant.vercel.app
  CLIENT_ORIGIN: commaList(["http://localhost:5173"]),
  MONGODB_URI: z.string().startsWith("mongodb", "must be a MongoDB connection string"),

  // Default model (Ollama on your PC in development). Always available.
  LLM_BASE_URL: z.string().url(),
  LLM_API_KEY: z.string().min(1),
  LLM_MODEL: z.string().min(1),

  // Optional free cloud providers. Leave the key empty to hide them.
  GROQ_API_KEY: z.string().optional(),
  GROQ_MODELS: commaList(["llama-3.3-70b-versatile"]),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODELS: commaList(["gemini-2.5-flash"]),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("❌ Invalid or missing environment variables:");
  for (const issue of result.error.issues) {
    console.error(`   - ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = result.data;
