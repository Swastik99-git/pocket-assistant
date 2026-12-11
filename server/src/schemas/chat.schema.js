// What a valid POST /api/chat body looks like.
// Never trust data from the browser: check its shape before using it.

import { z } from "zod";

const messageSchema = z.object({
  // Only "user" and "assistant". The browser may NOT send "system" messages:
  // the system prompt belongs to the server (see llm.service.js).
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1, "Message cannot be empty").max(4000, "Message is too long (max 4000 characters)"),
});

export const chatRequestSchema = z.object({
  messages: z
    .array(messageSchema)
    .min(1, "Send at least one message")
    .max(50, "Too many messages (max 50); start a new conversation")
    .refine((msgs) => msgs.at(-1)?.role === "user", {
      message: "The last message must be from the user",
    }),
});
