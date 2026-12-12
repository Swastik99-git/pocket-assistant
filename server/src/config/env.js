// Reads and CHECKS environment variables once, at startup.
// If something is missing, the server refuses to start with a clear message,
// instead of crashing later in the middle of a user's request ("fail fast").

import { z } from "zod";

// "a,b , c" → ["a", "b", "c"]
const commaList = z
  .string()
  .transform((s) => s.split(",").map((x) => x.trim()).filter(Boolean));

const envSchema = z.object({
  PORT: z.coerce.number().default(5000), // .env values are strings; coerce turns "5000" into 5000
  MONGODB_URI: z.string().startsWith("mongodb", "must be a MongoDB connection string"),

  // Default model (Ollama on your PC in development). Always available.
  LLM_BASE_URL: z.string().url(),
  LLM_API_KEY: z.string().min(1),
  LLM_MODEL: z.string().min(1),

  // Optional free cloud providers. Leave the key empty to hide them.
  GROQ_API_KEY: z.string().optional(),
  GROQ_MODELS: commaList.default("llama-3.3-70b-versatile"),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODELS: commaList.default("gemini-2.5-flash"),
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
