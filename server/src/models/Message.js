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
  },
  { timestamps: true }
);

export const Message = mongoose.model("Message", messageSchema);
