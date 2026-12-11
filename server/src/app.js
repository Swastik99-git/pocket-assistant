// Builds the Express app (routes + middleware) WITHOUT starting it.
// Keeping this separate from index.js lets tests import the app later.

import express from "express";
import { chatRouter } from "./routes/chat.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

export const app = express();

app.use(express.json({ limit: "100kb" })); // parse JSON bodies; reject huge ones

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/chat", chatRouter);

// TODO (your task): a 404 handler for unknown routes goes here.

app.use(errorHandler); // must be LAST, after all routes
