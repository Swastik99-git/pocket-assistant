// Milestone 2, part 1: proving the API remembers NOTHING between calls.
// Run with: npm run forgetful

import { client, MODEL } from "./llm.js";

// A tiny helper: send ONE message, return the reply text.
async function ask(text) {
  const response = await client.chat.completions.create({
    model: MODEL,
    max_tokens: 200,
    messages: [{ role: "user", content: text }], // only this one message!
  });
  return response.choices[0].message.content;
}

// Call 1: introduce ourselves.
const first = "Hi! My name is Rohan and my favourite cricketer is Virat Kohli.";
console.log("YOU:", first);
console.log("AI: ", await ask(first));

// Call 2: a completely separate request.
const second = "What is my name, and who is my favourite cricketer?";
console.log("\nYOU:", second);
console.log("AI: ", await ask(second));
