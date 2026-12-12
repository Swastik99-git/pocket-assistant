import { Router } from "express";
import { chatRequestSchema } from "../schemas/chat.schema.js";
import { streamReply } from "../services/llm.service.js";
import { startSSE } from "../utils/sse.js";
import { toPublicError } from "../utils/publicError.js";

export const chatRouter = Router();

// POST /api/chat  →  streams the reply as Server-Sent Events
// Body: { messages: [{ role: "user", content: "Hi!" }, ...] }
// Events: "delta" { text }  ...  then "done" { reply, truncated, usage, model }
//         or "error" { error } if something fails mid-stream
chatRouter.post("/", async (req, res) => {
  // 1. Validate first. A bad body gets a normal 400 JSON response.
  const { messages } = chatRequestSchema.parse(req.body);

  // 2. If the browser disconnects (tab closed, Stop button), stop the AI too:
  //    no point paying for / waiting on tokens nobody will read.
  const controller = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) controller.abort();
  });

  let sse = null;
  try {
    const result = await streamReply(messages, {
      signal: controller.signal,
      onStart: () => (sse = startSSE(res)),
      onDelta: (text) => sse.send("delta", { text }),
    });
    sse.send("done", result);
  } catch (err) {
    if (controller.signal.aborted) return; // client left; nothing to send
    if (!sse) throw err; // stream never started → normal JSON error via errorHandler
    sse.send("error", toPublicError(err).body); // stream started → report inside it
  } finally {
    sse?.end();
  }
});
