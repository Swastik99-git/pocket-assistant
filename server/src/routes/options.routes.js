import { Router } from "express";
import { MODELS, DEFAULT_MODEL_ID } from "../config/models.js";
import { PERSONAS, DEFAULT_PERSONA } from "../config/personas.js";

export const optionsRouter = Router();

// GET /api/options → what the UI can offer in its pickers.
// Only public info: no URLs, keys or system prompts leave the server.
optionsRouter.get("/", (req, res) => {
  res.json({
    models: MODELS.map(({ id, label, provider }) => ({ id, label, provider: provider.id })),
    personas: Object.entries(PERSONAS).map(([id, p]) => ({ id, name: p.name, description: p.description })),
    defaults: { modelId: DEFAULT_MODEL_ID, persona: DEFAULT_PERSONA },
  });
});
