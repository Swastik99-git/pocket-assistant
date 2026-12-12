# Pocket Assistant

A streaming AI chat assistant with saved conversations and a token/cost meter, built while learning AI engineering as a MERN developer.

**Project 1 of 10** in my AI-engineering learning roadmap. Built on a ₹0 budget: a local open-source model through [Ollama](https://ollama.com), with free cloud tiers (Groq / Gemini) as an option.

## Stack
- **Backend:** Node.js 20, Express 5, Zod, MongoDB + Mongoose
- **AI:** `openai` npm package against any OpenAI-compatible API (Ollama locally, `llama3.2:3b`)
- **Frontend:** React 19, Vite, Tailwind CSS v4

## Progress
- [x] **Milestone 1:** first LLM call; tokens, `max_tokens`, `finish_reason`, non-deterministic output
- [x] **Milestone 2:** statelessness; conversation memory by resending history; context window
- [x] **Milestone 3:** Express API with Zod validation and error handling
- [x] **Milestone 4:** streaming replies (SSE) to a React + Tailwind chat UI with a Stop button
- [x] **Milestone 5:** conversations saved in MongoDB; sidebar; history trimmed to fit the context window
- [x] **Milestone 6:** token and cost meter: cost per reply, per chat, and a usage dashboard (MongoDB aggregation)
- [ ] Milestone 7: personas and model picker
- [ ] Milestone 8: hardening, tests, deployment

## Run it locally
You need Node.js 20+, [Ollama](https://ollama.com) and MongoDB (local Community Server, or a free Atlas M0 cluster).

1. Pull a model: `ollama pull llama3.2:3b`
2. Start the server:
   ```bash
   cd server
   npm install
   cp .env.example .env   # works as-is for Ollama + local MongoDB
   npm run dev            # http://localhost:5000
   ```
3. Start the client (second terminal):
   ```bash
   cd client
   npm install
   npm run dev            # http://localhost:5173
   ```

## API
Every `/api/conversations` request needs an `X-Client-Id` header (a UUID the browser creates once). It keeps each browser's chats separate. It is **not** real authentication.

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/api/health` | | `{ "status": "ok" }` |
| GET | `/api/conversations` | | `[{ _id, title, updatedAt }]` |
| POST | `/api/conversations` | | the new conversation (`201`) |
| GET | `/api/conversations/:id` | | conversation + `messages` |
| DELETE | `/api/conversations/:id` | | `204` |
| GET | `/api/usage` | | totals and per-model tokens and cost |
| POST | `/api/conversations/:id/messages` | `{ "content": "..." }` | **SSE stream**: `delta { text }` … then `done { message, title }` or `error { error }` |

Errors come back as JSON: `400` invalid input, `404` not found, `502` AI provider error, `503` AI service unreachable, `429` rate limited.

## Learning scripts (`server/`)
- `npm run hello`: a single LLM call (Milestone 1)
- `npm run forgetful`: shows the model forgetting between calls (Milestone 2)
- `npm run remember`: conversation memory by resending history (Milestone 2)
