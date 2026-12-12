import { Router } from "express";
import { Conversation } from "../models/Conversation.js";
import { Message } from "../models/Message.js";
import { PRICING, DEFAULT_PRICING, USD_TO_INR } from "../config/pricing.js";

export const usageRouter = Router();

// GET /api/usage → token and cost totals for this client, overall and per model
usageRouter.get("/", async (req, res) => {
  const conversations = await Conversation.find({ clientId: req.clientId }).select("_id").lean();
  const ids = conversations.map((c) => c._id);

  // MongoDB aggregation: filter → group → sum, done inside the database.
  // Much faster than loading every message into Node and adding them up.
  const byModel = await Message.aggregate([
    { $match: { conversationId: { $in: ids }, role: "assistant" } },
    {
      $group: {
        _id: "$model",
        replies: { $sum: 1 },
        inputTokens: { $sum: "$usage.inputTokens" },
        outputTokens: { $sum: "$usage.outputTokens" },
        actualUsd: { $sum: "$cost.actualUsd" },
        estimatedUsd: { $sum: "$cost.estimatedUsd" },
      },
    },
    { $sort: { estimatedUsd: -1 } },
  ]);

  const totals = byModel.reduce(
    (t, m) => ({
      replies: t.replies + m.replies,
      inputTokens: t.inputTokens + m.inputTokens,
      outputTokens: t.outputTokens + m.outputTokens,
      actualUsd: t.actualUsd + m.actualUsd,
      estimatedUsd: t.estimatedUsd + m.estimatedUsd,
    }),
    { replies: 0, inputTokens: 0, outputTokens: 0, actualUsd: 0, estimatedUsd: 0 }
  );

  res.json({
    conversations: ids.length,
    totals,
    byModel: byModel.map(({ _id, ...rest }) => ({ model: _id ?? "unknown", ...rest })),
    pricing: { models: PRICING, default: DEFAULT_PRICING, usdToInr: USD_TO_INR },
  });
});
