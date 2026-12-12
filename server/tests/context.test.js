import { describe, it, expect } from "vitest";
import { buildContext } from "../src/services/context.service.js";

const msg = (role, content) => ({ role, content });

describe("buildContext (sliding window)", () => {
  it("sends the whole history when it fits, plus the new message last", () => {
    const history = [msg("user", "Hi, I'm Rohan"), msg("assistant", "Hello Rohan!")];
    expect(buildContext(history, "What's my name?")).toEqual([...history, msg("user", "What's my name?")]);
  });

  it("keeps only the newest messages when there are too many", () => {
    const history = Array.from({ length: 10 }, (_, i) => msg(i % 2 ? "assistant" : "user", `m${i}`));
    const result = buildContext(history, "new", { maxMessages: 4, maxChars: 10_000 });
    expect(result.map((m) => m.content)).toEqual(["m6", "m7", "m8", "m9", "new"]);
  });

  it("stops adding old messages once the character budget is used up", () => {
    const history = [msg("user", "a".repeat(50)), msg("assistant", "b".repeat(50)), msg("user", "c".repeat(50))];
    const result = buildContext(history, "new", { maxMessages: 20, maxChars: 110 });
    expect(result.map((m) => m.content[0])).toEqual(["c", "n"]);
  });

  it("never starts the context with an assistant message", () => {
    const history = [msg("user", "q1"), msg("assistant", "a1"), msg("user", "q2"), msg("assistant", "a2")];
    const result = buildContext(history, "q3", { maxMessages: 3, maxChars: 10_000 });
    expect(result[0].role).toBe("user");
    expect(result.map((m) => m.content)).toEqual(["q2", "a2", "q3"]);
  });
});
