import { Router } from "express";
import { chatRequestSchema } from "../schemas/chat.schema.js";
import { generateReply } from "../services/llm.service.js";

export const chatRouter = Router();

// POST /api/chat
// Body: { messages: [{ role: "user", content: "Hi!" }, ...] }
chatRouter.post("/", async (req, res) => {
  // 1. Validate. parse() throws a ZodError if the body is wrong;
  //    Express 5 forwards that error to our errorHandler automatically.
  const { messages } = chatRequestSchema.parse(req.body);

  // 2. Ask the model.
  const result = await generateReply(messages);

  // 3. Send back only what the frontend needs.
  res.json(result);
});
