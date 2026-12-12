import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    // Which browser owns this conversation (see middleware/clientId.js).
    clientId: { type: String, required: true, index: true },
    title: { type: String, default: "New chat", maxlength: 80 },
  },
  { timestamps: true } // adds createdAt + updatedAt automatically
);

export const Conversation = mongoose.model("Conversation", conversationSchema);
