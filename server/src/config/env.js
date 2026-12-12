// Reads and CHECKS environment variables once, at startup.
// If something is missing, the server refuses to start with a clear message,
// instead of crashing later in the middle of a user's request ("fail fast").

import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(5000), // .env values are strings; coerce turns "5000" into 5000
  LLM_BASE_URL: z.string().url(),
  LLM_API_KEY: z.string().min(1),
  LLM_MODEL: z.string().min(1),
  MONGODB_URI: z.string().startsWith("mongodb", "must be a MongoDB connection string"),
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
