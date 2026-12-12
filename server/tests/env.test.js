// Regression test for the Zod 4 default-vs-transform bug (Milestone 8).
import { describe, it, expect, vi, beforeEach } from "vitest";

async function loadEnv(extra) {
  vi.resetModules(); // env.js runs once per import: re-import with new variables
  for (const [k, v] of Object.entries(extra)) vi.stubEnv(k, v);
  return (await import("../src/config/env.js")).env;
}

describe("env list variables", () => {
  beforeEach(() => vi.unstubAllEnvs());

  it("uses an ARRAY default when the variable is missing", async () => {
    const env = await loadEnv({});
    expect(env.CLIENT_ORIGIN).toEqual(["http://localhost:5173"]);
    expect(env.GROQ_MODELS).toEqual(["llama-3.3-70b-versatile"]);
  });

  it("uses the default when the variable is empty (GROQ_MODELS= in .env)", async () => {
    expect((await loadEnv({ GROQ_MODELS: "" })).GROQ_MODELS).toEqual(["llama-3.3-70b-versatile"]);
  });

  it("splits comma-separated values and trims spaces", async () => {
    const env = await loadEnv({ CLIENT_ORIGIN: "https://a.vercel.app, http://localhost:5173" });
    expect(env.CLIENT_ORIGIN).toEqual(["https://a.vercel.app", "http://localhost:5173"]);
  });
});
