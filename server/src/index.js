// Entry point: load config, start listening.
// Run with: npm run dev

import { env } from "./config/env.js";
import { app } from "./app.js";

app.listen(env.PORT, () => {
  console.log(`✅ Server running on http://localhost:${env.PORT}`);
  console.log(`   Model: ${env.LLM_MODEL} via ${env.LLM_BASE_URL}`);
});
