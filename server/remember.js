// Milestone 2, part 2: YOUR TASK. Make the model remember across 3 calls.
// Run with: npm run remember
//
// Goal: the model should answer call 3 correctly using facts from calls 1 and 2.
// Rule: the API remembers nothing, so YOUR code must keep the conversation.

import { client, MODEL } from "./llm.js";

// TODO 1: Create an array to hold the whole conversation.
//         (What should it start as?)
const conversation = []; // This will hold the conversation history

async function chat(userText) {
  // TODO 2: Add the user's message to the conversation array.
  //         Shape: { role: "user", content: userText }
  conversation.push({ role: "user", content: userText });

  const response = await client.chat.completions.create({
    model: MODEL,
    max_tokens: 200,
    messages: conversation, // TODO 3: send the WHOLE conversation, not an empty array
  });

  const reply = response.choices[0].message.content;

  // TODO 4: Add the model's reply to the conversation array too.
  //         Hint: what `role` does the model's message have?
  //         (You saw it in Milestone 1, exercise 3.)
  conversation.push({ role: "assistant", content: reply });

  // TODO 5: Print how many tokens this call used (response.usage.prompt_tokens).
  //         Watch what happens to this number on each call.
  console.log("Tokens used:", response.usage.prompt_tokens);

  return reply;
}

// Three separate calls. Don't change these lines.
console.log("AI:", await chat("Hi! My name is Rohan."));
console.log("AI:", await chat("My favourite cricketer is Virat Kohli."));
console.log("AI:", await chat("What is my name, and who is my favourite cricketer?"));
