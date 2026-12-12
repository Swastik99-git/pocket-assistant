import mongoose from "mongoose";

// Messages live in their own collection (not an array inside Conversation),
// so a long chat never hits MongoDB's 16 MB document limit, and we can
// query/paginate messages on their own.
const messageSchema = new mongoose.Schema(
  {
    conversationId: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true, index: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },

    // Only filled for assistant messages:
    model: String,
    truncated: Boolean,
    usage: {
      inputTokens: Number,
      outputTokens: Number,
    },
    // Saved at the time of the reply (see services/cost.service.js).
    cost: {
      actualUsd: Number, // what was really paid (₹0 on free models)
      estimatedUsd: Number, // same tokens at the example paid rate
    },
  },
  { timestamps: true }
);

export const Message = mongoose.model("Message", messageSchema);
