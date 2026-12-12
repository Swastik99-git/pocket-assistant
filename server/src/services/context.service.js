// Decides WHICH past messages are sent to the model (the "context").
//
// Milestone 2 lesson: the model remembers nothing, so we resend history.
// But history grows forever and the context window is small (4,096 tokens
// for llama3.2:3b in Ollama). So we keep only the most recent messages
// that fit in a budget: a "sliding window".

export const CONTEXT_LIMITS = {
  maxMessages: 20, // never send more than this many past messages
  maxChars: 12000, // rough stand-in for tokens (~4 chars per token in English)
};

/**
 * @param {{ role: string, content: string }[]} history  oldest → newest, from the database
 * @param {string} newUserText  the message the user just sent
 * @returns {{ role: string, content: string }[]} what to send to the model
 */
export function buildContext(history, newUserText, limits = CONTEXT_LIMITS) {
  const newMessage = { role: "user", content: newUserText };
  let budget = limits.maxChars - newUserText.length;
  const kept = [];

  // Walk backwards from the newest message, keep while it fits.
  for (let i = history.length - 1; i >= 0 && kept.length < limits.maxMessages; i--) {
    const { role, content } = history[i];
    if (content.length > budget) break;
    budget -= content.length;
    kept.unshift({ role, content });
  }

  // Models expect the conversation to start with a user message,
  // so drop a leading assistant message left over from trimming.
  if (kept[0]?.role === "assistant") kept.shift();

  return [...kept, newMessage];
}
