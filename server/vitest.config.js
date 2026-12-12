import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Tests get their OWN settings: a separate database (wiped after the run)
    // and a fake AI address. The real AI is mocked in the tests, so no model
    // needs to run and every result is predictable.
    env: {
      NODE_ENV: "test",
      MONGODB_URI: "mongodb://127.0.0.1:27017/pocket-assistant-test",
      LLM_BASE_URL: "http://127.0.0.1:9/v1",
      LLM_API_KEY: "test",
      LLM_MODEL: "test-model",
    },
    fileParallelism: false, // test files share one database: run them one at a time
  },
});
