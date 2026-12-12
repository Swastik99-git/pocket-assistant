import mongoose from "mongoose";
import { PERSONA_IDS, DEFAULT_PERSONA } from "../config/personas.js";
import { DEFAULT_MODEL_ID } from "../config/models.js";

const conversationSchema = new mongoose.Schema(
  {
    // Which browser owns this conversation (see middleware/clientId.js).
    clientId: { type: String, required: true, index: true },
    title: { type: String, default: "New chat", maxlength: 80 },
    persona: { type: String, enum: PERSONA_IDS, default: DEFAULT_PERSONA },
    modelId: { type: String, default: DEFAULT_MODEL_ID }, // e.g. "groq:llama-3.3-70b-versatile" (config/models.js)
  },
  { timestamps: true } // adds createdAt + updatedAt automatically
);

export const Conversation = mongoose.model("Conversation", conversationSchema);
