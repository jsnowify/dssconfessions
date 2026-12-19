const test = require("node:test");
const assert = require("node:assert/strict");
const { validateConfessionInput } = require("../utils/validation");

test("confession spacing collapses before length validation and keeps paragraphs", () => {
  const result = validateConfessionInput({
    to: "A",
    content: "Hello" + " ".repeat(3100) + "there\n\nMiss\t \u00a0you",
    song: { id: "a".repeat(22) },
  });
  assert.equal(result.data.content, "Hello there\n\nMiss you");
});
