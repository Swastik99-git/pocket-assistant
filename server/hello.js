// Milestone 1: our first call to an LLM.
// Run with: npm run hello
// Which model answers is decided by .env (Ollama, Groq or Gemini), not by this code.

import OpenAI from "openai";

// 1. Create the client. baseURL decides WHICH server we talk to.
//    Ollama ignores the key, but the package requires one, so .env has "ollama".
const client = new OpenAI({
  baseURL: process.env.LLM_BASE_URL,
  apiKey: process.env.LLM_API_KEY,
});

// 2. Send one request. This is an HTTPS POST to /chat/completions.
const response = await client.chat.completions.create({
  model: process.env.LLM_MODEL,
  max_tokens: 20, // upper limit on how long the reply may be
  messages: [
    { role: "user", content: "What is an API?" },
  ],
});

// 3. The reply. `choices` is an ARRAY (you can ask for several answers at once);
//    we asked for one, so we read choices[0].
console.log("Reply:\n" + response.choices[0].message.content);

// 4. The parts developers care about besides the text.
console.log("\nFinish reason:", response.choices[0].finish_reason);
console.log("Usage:", response.usage);

// Uncomment to see the whole raw response object:
console.log(JSON.stringify(response, null, 2));
