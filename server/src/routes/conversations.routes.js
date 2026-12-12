import { Router } from "express";
import { Conversation } from "../models/Conversation.js";
import { Message } from "../models/Message.js";
import {
  idParamSchema,
  createConversationSchema,
  updateConversationSchema,
  sendMessageSchema,
} from "../schemas/conversation.schema.js";
import { findModel } from "../config/models.js";
import { PERSONAS, DEFAULT_PERSONA } from "../config/personas.js";
import { buildContext } from "../services/context.service.js";
import { streamReply } from "../services/llm.service.js";
import { costForReply } from "../services/cost.service.js";
import { startSSE } from "../utils/sse.js";
import { HttpError, toPublicError } from "../utils/publicError.js";

export const conversationsRouter = Router();

// Load a conversation ONLY if it belongs to this client.
// Someone else's id gives the same 404 as a missing one, so ids can't be probed.
async function findOwnedConversation(req) {
  const { id } = idParamSchema.parse(req.params);
  const conversation = await Conversation.findOne({ _id: id, clientId: req.clientId });
  if (!conversation) throw new HttpError(404, "Conversation not found");
  return conversation;
}

// GET /api/conversations → list, newest first
conversationsRouter.get("/", async (req, res) => {
  const conversations = await Conversation.find({ clientId: req.clientId })
    .sort({ updatedAt: -1 })
    .select("title persona modelId updatedAt")
    .lean();
  res.json(conversations);
});

// POST /api/conversations → create an empty conversation
// Body (optional): { persona: "tutor", modelId: "default:llama3.2:3b" }
conversationsRouter.post("/", async (req, res) => {
  const { persona, modelId } = createConversationSchema.parse(req.body ?? {});
  const conversation = await Conversation.create({ clientId: req.clientId, persona, modelId });
  res.status(201).json(conversation);
});

// PATCH /api/conversations/:id → switch the model (to compare models mid-chat)
conversationsRouter.patch("/:id", async (req, res) => {
  const conversation = await findOwnedConversation(req);
  const { modelId } = updateConversationSchema.parse(req.body);
  conversation.modelId = modelId;
  await conversation.save();
  res.json(conversation);
});

// GET /api/conversations/:id → the conversation with all its messages
conversationsRouter.get("/:id", async (req, res) => {
  const conversation = await findOwnedConversation(req);
  const messages = await Message.find({ conversationId: conversation._id }).sort({ _id: 1 }).lean();
  res.json({ ...conversation.toObject(), messages });
});

// DELETE /api/conversations/:id → delete it and its messages
conversationsRouter.delete("/:id", async (req, res) => {
  const conversation = await findOwnedConversation(req);
  await Message.deleteMany({ conversationId: conversation._id });
  await conversation.deleteOne();
  res.status(204).end();
});

// POST /api/conversations/:id/messages → send a message, stream the reply (SSE)
// Events: "delta" { text } ... then "done" { message } or "error" { error }
conversationsRouter.post("/:id/messages", async (req, res) => {
  const conversation = await findOwnedConversation(req);
  const { content } = sendMessageSchema.parse(req.body);

  const model = findModel(conversation.modelId);
  if (!model) {
    // e.g. the chat used Groq, but GROQ_API_KEY was removed from .env
    throw new HttpError(400, "This chat's model is no longer available. Pick another model.");
  }
  const persona = PERSONAS[conversation.persona] ?? PERSONAS[DEFAULT_PERSONA];

  // History comes from OUR database, not from the browser,
  // so a user can't fake earlier "assistant" messages.
  // Sort by _id, not createdAt: two messages saved together can share the same
  // createdAt millisecond, but ObjectIds always increase in creation order.
  const history = await Message.find({ conversationId: conversation._id })
    .sort({ _id: 1 })
    .select("role content")
    .lean();
  const context = buildContext(history, content);

  const controller = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) controller.abort();
  });

  let sse = null;
  try {
    const result = await streamReply(context, {
      model,
      persona,
      signal: controller.signal,
      onStart: () => (sse = startSSE(res)),
      onDelta: (text) => sse.send("delta", { text }),
    });

    // Save BOTH messages only after the reply succeeded (Milestone 2 review point):
    // a failed call never leaves a question without an answer in the history.
    const usage = {
      inputTokens: result.usage?.prompt_tokens ?? 0,
      outputTokens: result.usage?.completion_tokens ?? 0,
    };

    // insertMany keeps the array order: user first, then assistant.
    const [, assistantMessage] = await Message.insertMany([
      { conversationId: conversation._id, role: "user", content },
      {
        conversationId: conversation._id,
        role: "assistant",
        content: result.reply,
        model: result.model,
        truncated: result.truncated,
        usage,
        cost: costForReply(result.model, usage),
      },
    ]);

    // First message names the chat (free: no extra AI call needed).
    if (conversation.title === "New chat") {
      conversation.title = content.length > 40 ? content.slice(0, 40) + "…" : content;
    }
    conversation.updatedAt = new Date(); // moves it to the top of the list
    await conversation.save();

    sse.send("done", { message: assistantMessage, title: conversation.title });
  } catch (err) {
    if (controller.signal.aborted) return; // user pressed Stop / closed the tab: nothing saved
    if (!sse) throw err; // stream never started → normal JSON error
    sse.send("error", toPublicError(err).body);
  } finally {
    sse?.end();
  }
});
