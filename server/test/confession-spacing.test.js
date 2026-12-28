const test = require("node:test");
const assert = require("node:assert/strict");
const { validateConfessionInput } = require("../utils/validation");
const { normalizeWhitespace } = require("../utils/normalize-whitespace");

for (const [name, raw, expected] of [
  ["repeated spaces", "Hi    there\t \u00a0friend!", "Hi there friend!"],
  ["excessive enters", "First\n\n\n\nLast", "First\n\nLast"],
  ["whitespace-only lines", "Hi \n  \n\t\n \u00a0 \n there", "Hi\n\nthere"],
  ["pasted line endings", "A\r\nB\r\n\r\n\rC\u2028D", "A\nB\n\nC\nD"],
  ["intentional breaks", "A.\nB!\n\nC?", "A.\nB!\n\nC?"],
  ["invisible marks on empty lines", "\u200eA \n\u200e\n\u200e\n\u200b\n\u200eB", "A\n\nB"],
  ["blank filler characters", "A\n\u2800\n\u3164\n\nB", "A\n\nB"],
  ["emoji joiners", "\u{1F469}\u200d\u{1F4BB} hi", "\u{1F469}\u200d\u{1F4BB} hi"],
  ["pending typing space", " Hi   ", " Hi "],
  ["pending paragraph", "Hi\n\n\n", "Hi\n\n"],
]) {
  test(name, async () => {
    const client = await import("../../client/src/utils/confession-spacing.mjs");
    for (const normalize of [client.normalizeWhitespace, normalizeWhitespace]) {
      assert.equal(normalize(raw), expected);
      assert.equal(normalize(expected), expected);
    }
    const result = validateConfessionInput({ to: "A", content: raw, song: { id: "a".repeat(22) } });
    assert.equal(result.data.content, expected.trim());
  });
}

test("empty and oversized normalized messages remain invalid", () => {
  for (const content of [" \n\t\n ", "a".repeat(3001), null]) {
    assert.equal(validateConfessionInput({ to: "A", content, song: { id: "a".repeat(22) } }).valid, false);
  }
});

test("confession spacing collapses before length validation and keeps paragraphs", () => {
  const result = validateConfessionInput({
    to: "A",
    content: "Hello" + " ".repeat(3100) + "there\n\nMiss\t \u00a0you",
    song: { id: "a".repeat(22) },
  });
  assert.equal(result.data.content, "Hello there\n\nMiss you");
});

test("only short letters are written larger on the Home pile", async () => {
  const { messageSize } = await import("../../client/src/utils/confession-spacing.mjs");
  assert.equal(messageSize("Hi"), "short");
  assert.equal(messageSize("a".repeat(60)), "short");
  assert.equal(messageSize("a".repeat(61)), "medium");
  assert.equal(messageSize("a".repeat(120)), "medium");
  assert.equal(messageSize("a".repeat(121)), undefined);
  // Many short lines need as much height as a longer letter.
  assert.equal(messageSize("a\nb\nc\nd\ne"), "medium");
  assert.equal(messageSize("a\nb\nc\nd\ne\nf"), undefined);
});
