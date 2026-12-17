# Pocket Assistant

A streaming AI chat assistant with saved conversations and a token/cost meter, built while learning AI engineering as a MERN developer.

**Project 1 of 10** in my AI-engineering learning roadmap. Built on a ₹0 budget: a local open-source model through [Ollama](https://ollama.com), with free cloud tiers (Groq / Gemini) as an option.

**Live demo:** https://pocket-assistant1.vercel.app (frontend on Vercel, API on Render, database on MongoDB Atlas, AI on Groq, all free tiers). The API sleeps after ~15 minutes idle, so the first message can take up to a minute.

## Stack
- **Backend:** Node.js 20, Express 5, Zod, MongoDB + Mongoose
- **AI:** `openai` npm package against any OpenAI-compatible API (Ollama locally, `llama3.2:3b`)
- **Frontend:** React 19, Vite, Tailwind CSS v4
- **Security & tests:** helmet, cors, express-rate-limit, Vitest, Supertest

## Progress
- [x] **Milestone 1:** first LLM call; tokens, `max_tokens`, `finish_reason`, non-deterministic output
- [x] **Milestone 2:** statelessness; conversation memory by resending history; context window
- [x] **Milestone 3:** Express API with Zod validation and error handling
- [x] **Milestone 4:** streaming replies (SSE) to a React + Tailwind chat UI with a Stop button
- [x] **Milestone 5:** conversations saved in MongoDB; sidebar; history trimmed to fit the context window
- [x] **Milestone 6:** token and cost meter: cost per reply, per chat, and a usage dashboard (MongoDB aggregation)
- [x] **Milestone 7:** personas (server-side system prompts + temperature) and a model picker (local Ollama, plus Groq/Gemini free tiers when a key is set)
- [x] **Milestone 8:** security (helmet, CORS, rate limits), 26 automated tests (Vitest + Supertest, fake AI), deployment config for Render + Vercel

## Run it locally
You need Node.js 20+, [Ollama](https://ollama.com) and MongoDB (local Community Server, or a free Atlas M0 cluster).

1. Pull a model: `ollama pull llama3.2:3b`
2. Start the server:
   ```bash
   cd server
   npm install
   cp .env.example .env   # works as-is for Ollama + local MongoDB
                          # optional: add a free GROQ_API_KEY to compare a 70B cloud model
   npm run dev            # http://localhost:5000
   ```
3. Start the client (second terminal):
   ```bash
   cd client
   npm install
   npm run dev            # http://localhost:5173
   ```

## Tests
```bash
cd server
npm test        # needs local MongoDB; uses its own pocket-assistant-test database
```
The AI is replaced by a fake in the tests, so they're fast, free and give the same result every run.

## Deploy (free tiers)
| Part | Service | Free tier notes |
|---|---|---|
| Database | MongoDB Atlas M0 | 512 MB. Render's free plan has no fixed IP, so allow access from `0.0.0.0/0` and use a strong password. |
| AI | Groq | Free key, no card. Rate limited per minute and per day. |
| Backend | Render (`render.yaml`) | Sleeps after ~15 min idle; the first request then takes up to a minute. |
| Frontend | Vercel | Root directory `client`; set `VITE_API_URL` to the Render URL. |

1. **Atlas:** create a free M0 cluster, a database user, and allow `0.0.0.0/0`. Copy the connection string.
2. **Groq:** create a free API key at console.groq.com.
3. **Render:** New → Blueprint → pick this repo. Fill in `MONGODB_URI`, `LLM_API_KEY` (Groq) and `CLIENT_ORIGIN` (set it after step 4, then redeploy).
4. **Vercel:** import the repo, root directory `client`, add `VITE_API_URL` = your Render URL, deploy.
5. Open the Vercel URL and send a message. If it fails, check the Render logs first.

Secrets live only in the Render dashboard and your local `.env`, never in Git.

## API
Every `/api/conversations` request needs an `X-Client-Id` header (a UUID the browser creates once). It keeps each browser's chats separate. It is **not** real authentication.

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/api/health` | | `{ "status": "ok" }` |
| GET | `/api/options` | | available `models`, `personas` and `defaults` (no header needed) |
| GET | `/api/conversations` | | `[{ _id, title, updatedAt }]` |
| POST | `/api/conversations` | `{ "persona"?, "modelId"? }` | the new conversation (`201`) |
| PATCH | `/api/conversations/:id` | `{ "modelId" }` | the updated conversation |
| GET | `/api/conversations/:id` | | conversation + `messages` |
| DELETE | `/api/conversations/:id` | | `204` |
| GET | `/api/usage` | | totals and per-model tokens and cost |
| POST | `/api/conversations/:id/messages` | `{ "content": "..." }` | **SSE stream**: `delta { text }` … then `done { message, title }` or `error { error }` |

Errors come back as JSON: `400` invalid input, `404` not found, `502` AI provider error, `503` AI service unreachable, `429` rate limited.

## Learning scripts (`server/`)
- `npm run hello`: a single LLM call (Milestone 1)
- `npm run forgetful`: shows the model forgetting between calls (Milestone 2)
- `npm run remember`: conversation memory by resending history (Milestone 2)
