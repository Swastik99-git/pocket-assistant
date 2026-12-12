// Builds the Express app (routes + middleware) WITHOUT starting it.
// Keeping this separate from index.js lets tests import the app.

import express from "express";
import { conversationsRouter } from "./routes/conversations.routes.js";
import { usageRouter } from "./routes/usage.routes.js";
import { optionsRouter } from "./routes/options.routes.js";
import { requireClientId } from "./middleware/clientId.js";
import { errorHandler } from "./middleware/errorHandler.js";

export const app = express();

app.use(express.json({ limit: "100kb" })); // parse JSON bodies; reject huge ones

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/options", optionsRouter);
app.use("/api/conversations", requireClientId, conversationsRouter);
app.use("/api/usage", requireClientId, usageRouter);

// 404: runs only if no route above answered the request.
// Normal middleware (3 params), so it sits BEFORE the error handler (4 params).
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use(errorHandler); // must be LAST, after all routes
