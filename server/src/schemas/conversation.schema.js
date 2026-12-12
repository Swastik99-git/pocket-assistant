// Shapes of valid input for the conversation routes.
// Never trust data from the browser: check it before using it.

import { z } from "zod";

// MongoDB ObjectIds are 24 hexadecimal characters.
export const idParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid conversation id"),
});

export const sendMessageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(4000, "Message is too long (max 4000 characters)"),
});
