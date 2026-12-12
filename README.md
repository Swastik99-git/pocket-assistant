# Pocket Assistant

A streaming AI chat assistant with saved conversations and a token/cost meter, built while learning AI engineering as a MERN developer.

**Project 1 of 10** in my AI-engineering learning roadmap. Built on a ₹0 budget: a local open-source model through [Ollama](https://ollama.com), with free cloud tiers (Groq / Gemini) as an option.

## Stack
- **Backend:** Node.js 20, Express 5, Zod
- **AI:** `openai` npm package against any OpenAI-compatible API (Ollama locally, `llama3.2:3b`)
- **Frontend:** React 19, Vite, Tailwind CSS v4
- **Coming next:** MongoDB Atlas

## Progress
- [x] **Milestone 1:** first LLM call; tokens, `max_tokens`, `finish_reason`, non-deterministic output
- [x] **Milestone 2:** statelessness; conversation memory by resending history; context window
- [x] **Milestone 3:** Express API `POST /api/chat` with Zod validation and error handling
- [x] **Milestone 4:** streaming replies (SSE) to a React + Tailwind chat UI with a Stop button
- [ ] Milestone 5: conversations in MongoDB
- [ ] Milestone 6: token and cost meter
- [ ] Milestone 7: personas and model picker
- [ ] Milestone 8: hardening, tests, deployment

## Run it locally
1. Install [Ollama](https://ollama.com) and pull a model: `ollama pull llama3.2:3b`
2. Set up the server:
   ```bash
   cd server
   npm install
   cp .env.example .env   # the Ollama settings work as-is
   npm run dev
   ```
3. Test it:
   ```bash
   curl -X POST http://localhost:5000/api/chat \
     -H "Content-Type: application/json" \
     -d '{"messages":[{"role":"user","content":"Hello!"}]}'
   ```

## API
| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/api/health` | | `{ "status": "ok" }` |
| POST | `/api/chat` | `{ "messages": [{ "role": "user" \| "assistant", "content": "..." }] }` | `{ "reply", "truncated", "usage", "model" }` |

Errors come back as JSON: `400` invalid input, `502` AI provider error, `503` AI service unreachable, `429` rate limited.

## Learning scripts (`server/`)
- `npm run hello`: a single LLM call (Milestone 1)
- `npm run forgetful`: shows the model forgetting between calls (Milestone 2)
- `npm run remember`: conversation memory by resending history (Milestone 2)
