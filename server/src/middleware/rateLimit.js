// Rate limiting: cap how many requests one IP address can make in a time window.
//
// Why: every chat message costs AI time (and money on paid models), and free
// tiers have their own limits. Without this, one script could flood the server
// and use up the whole Groq quota for everyone.

import { rateLimit } from "express-rate-limit";

const common = {
  standardHeaders: "draft-8", // tells clients their remaining quota (RateLimit header)
  legacyHeaders: false,
};

// Everything under /api: generous, just stops abuse.
export const apiLimiter = rateLimit({
  ...common,
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 300,
  message: { error: "Too many requests. Please slow down and try again in a few minutes." },
});

// Sending a chat message (the expensive part): much stricter.
export const chatLimiter = rateLimit({
  ...common,
  windowMs: 60 * 1000, // 1 minute
  limit: 10,
  message: { error: "You're sending messages too fast. Wait a minute and try again." },
});
