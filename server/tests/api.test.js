// API tests: real Express app + real (test) MongoDB, FAKE AI.
// supertest sends HTTP requests to the app without opening a port.

import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import OpenAI from "openai";

// Replace the AI with a fake that "streams" a fixed reply. vi.mock is hoisted
// above the imports, so the app below gets this version.
vi.mock("../src/services/llm.service.js", () => ({
  streamReply: vi.fn(async (messages, { onStart, onDelta }) => {
    onStart();
    onDelta("Hello ");
    onDelta("Rohan!");
    return { reply: "Hello Rohan!", truncated: false, usage: { prompt_tokens: 12, completion_tokens: 3 }, model: "test-model" };
  }),
}));

const { app } = await import("../src/app.js");
const { streamReply } = await import("../src/services/llm.service.js");

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const as = (clientId) => ({ "X-Client-Id": clientId });

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await mongoose.connection.dropDatabase(); // start clean
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe("basics", () => {
  it("GET /api/health → 200", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("unknown route → JSON 404", async () => {
    const res = await request(app).get("/api/nothing-here");
    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Route not found: GET /api/nothing-here");
  });

  it("sets security headers (helmet)", async () => {
    const res = await request(app).get("/api/health");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("GET /api/options lists models and personas, but no secrets", async () => {
    const res = await request(app).get("/api/options");
    expect(res.status).toBe(200);
    expect(res.body.models[0].id).toBe("default:test-model");
    expect(res.body.personas.map((p) => p.id)).toContain("tutor");
    expect(JSON.stringify(res.body)).not.toMatch(/apiKey|baseURL|systemPrompt/);
  });
});

describe("conversations", () => {
  let id;

  it("rejects requests without a valid X-Client-Id", async () => {
    expect((await request(app).get("/api/conversations")).status).toBe(400);
    expect((await request(app).get("/api/conversations").set(as("not-a-uuid"))).status).toBe(400);
  });

  it("creates a conversation with defaults", async () => {
    const res = await request(app).post("/api/conversations").set(as(A));
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ title: "New chat", persona: "assistant", modelId: "default:test-model" });
    id = res.body._id;
  });

  it("rejects an unknown persona or model", async () => {
    const res = await request(app).post("/api/conversations").set(as(A)).send({ persona: "hacker", modelId: "x:y" });
    expect(res.status).toBe(400);
    expect(res.body.details.map((d) => d.field)).toEqual(["persona", "modelId"]);
  });

  it("streams a reply over SSE and saves both messages", async () => {
    const res = await request(app).post(`/api/conversations/${id}/messages`).set(as(A)).send({ content: "Hi, I'm Rohan" });
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/text\/event-stream/);
    expect(res.text).toContain('event: delta\ndata: {"text":"Hello "}');
    expect(res.text).toContain("event: done");

    const saved = await request(app).get(`/api/conversations/${id}`).set(as(A));
    expect(saved.body.title).toBe("Hi, I'm Rohan");
    expect(saved.body.messages.map((m) => m.role)).toEqual(["user", "assistant"]);
    expect(saved.body.messages[1]).toMatchObject({ usage: { inputTokens: 12, outputTokens: 3 }, cost: { actualUsd: 0 } });
  });

  it("sends the saved history to the AI on the next message (memory)", async () => {
    await request(app).post(`/api/conversations/${id}/messages`).set(as(A)).send({ content: "What's my name?" });
    const sentToAI = streamReply.mock.calls.at(-1)[0];
    expect(sentToAI.map((m) => m.content)).toEqual(["Hi, I'm Rohan", "Hello Rohan!", "What's my name?"]);
  });

  it("rejects an empty message", async () => {
    const res = await request(app).post(`/api/conversations/${id}/messages`).set(as(A)).send({ content: "   " });
    expect(res.status).toBe(400);
  });

  it("returns JSON 503 (and saves nothing) when the AI is unreachable", async () => {
    streamReply.mockRejectedValueOnce(new OpenAI.APIConnectionError({ message: "connect ECONNREFUSED" }));
    const before = (await request(app).get(`/api/conversations/${id}`).set(as(A))).body.messages.length;

    const res = await request(app).post(`/api/conversations/${id}/messages`).set(as(A)).send({ content: "Hello?" });
    expect(res.status).toBe(503);
    expect(res.body.error).toMatch(/unreachable/);

    const after = (await request(app).get(`/api/conversations/${id}`).set(as(A))).body.messages.length;
    expect(after).toBe(before);
  });

  it("hides one client's chats from another", async () => {
    expect((await request(app).get(`/api/conversations/${id}`).set(as(B))).status).toBe(404);
    expect((await request(app).delete(`/api/conversations/${id}`).set(as(B))).status).toBe(404);
    expect((await request(app).get("/api/conversations").set(as(B))).body).toEqual([]);
  });

  it("reports usage totals", async () => {
    const res = await request(app).get("/api/usage").set(as(A));
    expect(res.status).toBe(200);
    expect(res.body.totals).toMatchObject({ replies: 2, inputTokens: 24, outputTokens: 6, actualUsd: 0 });
  });

  it("deletes a conversation", async () => {
    expect((await request(app).delete(`/api/conversations/${id}`).set(as(A))).status).toBe(204);
    expect((await request(app).get(`/api/conversations/${id}`).set(as(A))).status).toBe(404);
  });
});
