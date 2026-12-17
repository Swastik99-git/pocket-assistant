# Pocket Assistant

**A ChatGPT-style AI chat app that streams replies word by word, remembers your conversations and shows what every answer costs. Built with the MERN stack, entirely on free tools.**

🔗 **Live demo:** https://pocket-assistant1.vercel.app

> The free server sleeps after about 15 minutes without visitors, so the **first message can take up to a minute**. After that, replies start in about a second.

![Pocket Assistant: a chat where the AI explains what an API is, with token and cost details under the reply](docs/screenshot.jpg)

---

## Contents
- [What it does](#what-it-does)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Run it on your computer](#run-it-on-your-computer)
- [Environment variables](#environment-variables)
- [Tests](#tests)
- [Deploy it for free](#deploy-it-for-free)
- [API reference](#api-reference)
- [Project structure](#project-structure)
- [What this project teaches](#what-this-project-teaches)
- [Limitations and next steps](#limitations-and-next-steps)

---

## What it does

| Feature | What you see |
|---|---|
| 💬 **Streaming replies** | The answer appears word by word, like ChatGPT, with a **Stop** button |
| 🧠 **Conversation memory** | The AI remembers earlier messages in the same chat |
| 💾 **Saved chats** | Chats are stored in MongoDB. Close the tab, come back later, and continue |
| 🎭 **Personas** | Pick a helper: **Assistant**, **Tutor**, **Code Reviewer** or **Interview Coach** |
| 🔀 **Model picker** | Use a local open-source model, or free cloud models (Groq, Gemini) when a key is set |
| 💰 **Cost meter** | Tokens and cost for every reply, per chat, and on a usage dashboard |
| 🛡️ **Production basics** | Input validation, rate limits, CORS, security headers, 26 automated tests |

**Why build it?** Almost every AI product, from support bots to coding assistants, is built on the same core: send messages to a model, manage its memory, stream the reply, store it, track the cost and keep it secure. This project builds that core from scratch, without hiding it behind a framework. It's **Project 1 of 10** in my AI-engineering learning roadmap, and later projects reuse this foundation.

---

## How it works

```
 ┌─────────────┐   POST /api/conversations/:id/messages   ┌──────────────────┐
 │   React     │ ───────────────────────────────────────► │  Express API     │
 │  (Vercel)   │ ◄─────── reply streamed word by word ─── │  (Render)        │
 └─────────────┘          (Server-Sent Events)            └──────────────────┘
                                                            │            ▲
                                         load history,      │            │  reply +
                                         save messages      ▼            │  token usage
                                                  ┌───────────────┐   ┌──────────────────┐
                                                  │ MongoDB Atlas │   │ AI model         │
                                                  │ (chats, usage)│   │ Groq / Ollama    │
                                                  └───────────────┘   └──────────────────┘
```

**The journey of one message:**

1. You type a message in React and press Enter.
2. Express **validates** it with Zod (not empty, not too long, a real chat ID).
3. The server **loads the chat history from MongoDB**. The AI model has no memory of its own, so the conversation has to be sent again every time.
4. It **keeps only the most recent messages** that fit the model's context window (its reading limit).
5. It adds the chosen persona's **system prompt** (its instructions) and **temperature** (how creative it is).
6. It calls the model with streaming turned on.
7. Each small piece of text is **forwarded to the browser immediately** using Server-Sent Events.
8. When the reply is complete, your message and the reply are **saved together**, with token counts and cost.
9. If anything fails halfway, **nothing is saved**, so the history never contains a question without an answer.

**Provider-independent:** Ollama, Groq and Gemini all offer an OpenAI-compatible API, so a single file (`server/src/services/llm.service.js`) talks to all of them. Switching models only means changing a URL, a key and a model name.

---

## Tech stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4 | Fast development and a clean chat UI |
| Backend | Node.js 20, Express 5 | Express 5 forwards errors from `async` routes automatically |
| Database | MongoDB + Mongoose | Stores chats, messages, token usage and cost |
| Validation | Zod | Checks every request and the server's settings at startup |
| AI client | `openai` npm package | Works with any OpenAI-compatible provider |
| AI models | Ollama `llama3.2:3b` (local), Groq `qwen/qwen3.8-27b` (cloud) | Both free |
| Security | helmet, cors, express-rate-limit | Safe headers, allowed origins only, abuse protection |
| Testing | Vitest + Supertest | API tests with a fake AI: fast, free and repeatable |
| Hosting | Vercel, Render, MongoDB Atlas, Groq | All on free tiers: **total cost ₹0** |

---

## Run it on your computer

### What you need
- **Node.js 20.12 or newer**
- **MongoDB**: a local [Community Server](https://www.mongodb.com/try/download/community), or a free [Atlas](https://www.mongodb.com/cloud/atlas) cluster
- **An AI model**, either:
  - **[Ollama](https://ollama.com)** (free, offline, private). About 2 GB of disk; works on 8 GB RAM without a GPU, but replies are slow. **Or:**
  - **A free [Groq](https://console.groq.com) key** (no card needed). Fast, but needs internet and has rate limits.

### 1. Clone the repo
```bash
git clone https://github.com/Swastik99-git/pocket-assistant.git
cd pocket-assistant
```

### 2. Start the backend
```bash
cd server
npm install
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
```

With **Ollama**, `.env` works as it is. Just download the model once:
```bash
ollama pull llama3.2:3b
```

With **Groq** instead, change these three lines in `server/.env`:
```
LLM_BASE_URL=https://api.groq.com/openai/v1
LLM_API_KEY=your-groq-key
LLM_MODEL=qwen/qwen3.8-27b
```

Then start the server:
```bash
npm run dev               # http://localhost:5000  (restarts when you save a file)
```
You should see `✅ MongoDB connected` and `✅ Server running`. If a setting is missing, the server stops and tells you exactly which one.

### 3. Start the frontend (in a second terminal)
```bash
cd client
npm install
npm run dev               # http://localhost:5173
```

Open **http://localhost:5173** and say hello. 👋

---

## Environment variables

All of these go in `server/.env`, which is **gitignored**. Secrets never go to GitHub.

| Variable | Required | Example | Purpose |
|---|---|---|---|
| `MONGODB_URI` | ✅ | `mongodb://127.0.0.1:27017/pocket-assistant` | Database connection |
| `LLM_BASE_URL` | ✅ | `http://localhost:11434/v1` | Address of the default AI provider |
| `LLM_API_KEY` | ✅ | `ollama` | Its key (Ollama accepts any value) |
| `LLM_MODEL` | ✅ | `llama3.2:3b` | Default model |
| `PORT` | | `5000` | Server port (hosts like Render set it themselves) |
| `CLIENT_ORIGIN` | | `http://localhost:5173` | Website(s) allowed to call the API (CORS), comma-separated |
| `NODE_ENV` | | `production` | `development`, `production` or `test` |
| `GROQ_API_KEY` | | `gsk_...` | Adds Groq models to the model picker |
| `GROQ_MODELS` | | `qwen/qwen3.8-27b` | Which Groq models to offer, comma-separated |
| `GEMINI_API_KEY` | | | Adds Gemini models to the model picker |
| `GEMINI_MODELS` | | `gemini-2.5-flash` | Which Gemini models to offer, comma-separated |

**Frontend:** `client` has one optional variable, `VITE_API_URL`, the backend's address in production. Leave it empty locally; Vite forwards `/api` to `localhost:5000`. Anything starting with `VITE_` is visible to every visitor, so **never put a key in it**.

> **Model names change.** Providers retire models over time. If you get a "model not found" error, check your provider's current model list (for Groq, [console.groq.com](https://console.groq.com)) and update the model name.

---

## Tests

```bash
cd server
npm test
```

- **26 tests** covering the API routes, validation, error responses, the context-window trimming, the cost calculation and the settings check.
- The AI is replaced by a **fake**, so the tests are fast, free, need no internet and give the same result every run.
- They need a local MongoDB and use their own `pocket-assistant-test` database, so your real chats are never touched.

---

## Deploy it for free

| Part | Service | Free-tier notes |
|---|---|---|
| Database | MongoDB Atlas (M0) | 512 MB. Allow network access from `0.0.0.0/0`, because Render's free plan has no fixed IP, and use a strong password. |
| AI | Groq | Free key, no card. Limited requests per minute and per day. |
| Backend | Render | Sleeps after ~15 minutes idle; the next request wakes it in up to a minute. |
| Frontend | Vercel | Free Hobby plan. |

1. **Atlas:** create a free M0 cluster and a database user, and allow `0.0.0.0/0`. Copy the connection string and add the database name before the `?`: `...mongodb.net/pocket-assistant?...`
2. **Groq:** create a free API key.
3. **Render:** **New → Blueprint** and pick this repo; it reads [`render.yaml`](render.yaml) and fills in most settings. Or create a **Web Service** by hand with:
   - Root Directory: `server` · Build Command: `npm ci` · Start Command: `npm start` · Health Check Path: `/api/health`
   - Environment variables:
     ```
     NODE_ENV=production
     NODE_VERSION=20
     MONGODB_URI=<your Atlas connection string>
     LLM_BASE_URL=https://api.groq.com/openai/v1
     LLM_API_KEY=<your Groq key>
     LLM_MODEL=qwen/qwen3.8-27b
     CLIENT_ORIGIN=<your Vercel URL, set after step 4>
     ```
4. **Vercel:** import the repo, set Root Directory to `client`, and add `VITE_API_URL` = your Render URL (**no `/` at the end**).
5. **Connect them:** on Render, set `CLIENT_ORIGIN` to your Vercel URL (**no `/` at the end**), then redeploy.
6. Open your Vercel URL and send a message. If it fails, check the **Render logs** first.

After that, every `git push` to `main` redeploys both automatically.

---

## API reference

Every `/api/conversations` and `/api/usage` request needs an `X-Client-Id` header: a random ID the browser creates once and keeps in `localStorage`. It keeps each browser's chats separate. It is **not** real authentication (see [Limitations](#limitations-and-next-steps)).

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/api/health` | | `{ "status": "ok" }` |
| GET | `/api/options` | | Available `models`, `personas` and `defaults` (no header needed) |
| GET | `/api/conversations` | | Your chats: `[{ _id, title, persona, modelId, updatedAt }]` |
| POST | `/api/conversations` | `{ "persona"?, "modelId"? }` | The new chat (`201`) |
| GET | `/api/conversations/:id` | | The chat and its `messages` |
| PATCH | `/api/conversations/:id` | `{ "modelId" }` | The updated chat (switch models mid-chat) |
| DELETE | `/api/conversations/:id` | | `204` |
| POST | `/api/conversations/:id/messages` | `{ "content": "..." }` | **SSE stream** (see below) |
| GET | `/api/usage` | | Total and per-model tokens and cost |

**The SSE stream** for a new message looks like this:
```
event: delta
data: {"text":"Virat "}

event: delta
data: {"text":"Kohli"}

event: done
data: {"message": { ...the saved reply with usage and cost... }, "title": "..."}
```
If the AI fails partway, you get `event: error` with `{ "error": "..." }` instead of `done`.

**Errors** always come back as JSON, never as an HTML page:

| Status | Meaning |
|---|---|
| `400` | Invalid input (each problem is listed) |
| `404` | Chat or route not found |
| `429` | Too many requests: 10 messages per minute, 300 API requests per 15 minutes |
| `502` | The AI provider returned an error |
| `503` | The AI provider couldn't be reached |

---

## Project structure

```
pocket-assistant/
├── render.yaml                    # Render deployment blueprint
├── docs/screenshot.jpg
├── client/                        # React frontend (Vite + Tailwind)
│   └── src/
│       ├── App.jsx                # Layout: sidebar, chat, usage view
│       ├── api/
│       │   ├── client.js          # fetch helper, client ID, API errors
│       │   └── streamChat.js      # Reads the SSE stream from the server
│       ├── hooks/
│       │   ├── useChat.js         # Messages, sending, streaming, Stop button
│       │   ├── useConversations.js# Chat list: create, update, delete
│       │   └── useOptions.js      # Available models and personas
│       ├── components/            # ChatWindow, ChatInput, MessageBubble,
│       │                          # Sidebar, ChatSettings, UsagePanel
│       └── utils/format.js        # Number, ₹ and $ formatting
└── server/                        # Express backend
    ├── src/
    │   ├── index.js               # Starts the server after MongoDB connects
    │   ├── app.js                 # Middleware and routes, in order
    │   ├── db.js                  # MongoDB connection
    │   ├── config/
    │   │   ├── env.js             # Checks .env at startup (fail fast)
    │   │   ├── models.js          # Which AI providers and models are available
    │   │   ├── personas.js        # System prompts and temperatures
    │   │   └── pricing.js         # Token prices for the cost meter
    │   ├── services/
    │   │   ├── llm.service.js     # The ONLY file that talks to the AI
    │   │   ├── context.service.js # Keeps history within the context window
    │   │   └── cost.service.js    # Tokens → cost
    │   ├── routes/                # conversations, options, usage
    │   ├── schemas/               # Zod rules for every request
    │   ├── models/                # Mongoose: Conversation, Message
    │   ├── middleware/            # Client ID, rate limits, error handler
    │   └── utils/                 # SSE helper, safe error messages
    ├── tests/                     # Vitest + Supertest
    └── hello.js, forgetful.js, remember.js   # Small learning scripts
```

---

## What this project teaches

| Concept | Where to look |
|---|---|
| **Tokens and cost:** you pay per token, for input and output | `config/pricing.js`, `services/cost.service.js` |
| **Statelessness:** the model remembers nothing between calls | `server/forgetful.js` vs `server/remember.js` |
| **Context window:** a model can only read so much at once | `services/context.service.js` |
| **System prompts and temperature** | `config/personas.js` |
| **Streaming** with Server-Sent Events | `utils/sse.js`, `client/src/api/streamChat.js` |
| **Never trust input:** validate everything on the server | `schemas/`, `config/env.js` |
| **Keep secrets on the server:** the browser never sees a key | `services/llm.service.js`, `.gitignore` |
| **Testing AI apps** with a fake model | `tests/api.test.js` |

**Learning scripts** (run from `server/`):
- `npm run hello`: one AI call, printing the reply, the stop reason and the token usage
- `npm run forgetful`: shows the model forgetting your name between two calls
- `npm run remember`: fixes it by sending the conversation history

---

## Limitations and next steps

Being clear about what isn't done yet:

- **No login.** Chats are tied to a random browser ID, so clearing browser data loses access to them, and a phone and a laptop see different chats. Real authentication is the next step for public use.
- **Shared AI quota.** Every visitor uses the same free Groq key, so heavy traffic can hit Groq's rate limits.
- **The AI can be wrong.** Small models sometimes state false facts with confidence (hallucination). Always double-check important answers.
- **Simple memory.** Only the most recent messages are sent, so details from early in a long chat are forgotten. Summarizing old messages or retrieving relevant ones (RAG) would fix this. Both come later in the roadmap.

---

Built by [Swastik99-git](https://github.com/Swastik99-git) as Project 1 of a 10-project AI-engineering roadmap: from MERN developer to AI-enabled full-stack developer.
