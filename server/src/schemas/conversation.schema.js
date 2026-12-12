// Shapes of valid input for the conversation routes.
// Never trust data from the browser: check it before using it.

import { z } from "zod";
import { PERSONA_IDS, DEFAULT_PERSONA } from "../config/personas.js";
import { MODELS, DEFAULT_MODEL_ID } from "../config/models.js";

const MODEL_IDS = MODELS.map((m) => m.id);

// MongoDB ObjectIds are 24 hexadecimal characters.
export const idParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid conversation id"),
});

// Only ids from OUR lists are accepted: the browser can't invent a model or persona.
const modelId = z.enum(MODEL_IDS, { error: "Unknown or unavailable model" });

// Fields left out get the defaults. (Zod 4 note: a .default() on the whole
// object would skip these inner defaults, so the route passes `req.body ?? {}`.)
export const createConversationSchema = z.object({
  persona: z.enum(PERSONA_IDS, { error: "Unknown persona" }).default(DEFAULT_PERSONA),
  modelId: modelId.default(DEFAULT_MODEL_ID),
});

export const updateConversationSchema = z.object({
  modelId, // switch models mid-chat to compare them
});

export const sendMessageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(4000, "Message is too long (max 4000 characters)"),
});
