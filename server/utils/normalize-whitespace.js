// Keep the serverless entry independent of the client. Parity is tested in confession-spacing.test.js.
function normalizeWhitespace(text) {
  return text
    .replace(/\r\n?|[\u2028\u2029]/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n");
}

module.exports = { normalizeWhitespace };
