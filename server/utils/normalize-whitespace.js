// Keep the serverless entry independent of the client. Parity is tested in confession-spacing.test.js.
function normalizeWhitespace(text) {
  // Pasted text can hide invisible marks and blank filler characters that make
  // empty lines look filled. Joiners stay because emoji and some scripts need them.
  return text
    .replace(/[\u200b\u200e\u200f\u2060\ufeff]/g, "")
    .replace(/[\u115f\u1160\u2800\u3164\uffa0]/g, " ")
    .replace(/\r\n?|[\u2028\u2029]/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n");
}

module.exports = { normalizeWhitespace };
