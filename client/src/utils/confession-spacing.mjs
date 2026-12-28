// Keep pending spaces and line breaks at the cursor until submission.
export function normalizeWhitespace(text) {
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

// Short letters are written larger on the Home pile. The page bootstrap uses this
// function as source text, so keep it free of outside names.
export function messageSize(text) {
  // Lines the text needs when a line holds about this many letters.
  const lines = (width) => text.split("\n").reduce((sum, row) => sum + Math.ceil(row.length / width), 0);
  if (text.length <= 60 && lines(22) <= 4) return "short";
  if (text.length <= 120 && lines(24) <= 5) return "medium";
}

export function normalizeMessageField(field) {
  const { value, selectionStart, selectionEnd, selectionDirection, scrollTop } = field;
  const content = normalizeWhitespace(value);
  if (content !== value) {
    const position = (index) => {
      const prefix = normalizeWhitespace(value.slice(0, index));
      return prefix.endsWith(" ") && content[prefix.length - 1] === "\n"
        ? prefix.length - 1
        : prefix.length;
    };
    field.value = content;
    field.setSelectionRange(position(selectionStart), position(selectionEnd), selectionDirection);
  }
  field.style.height = "auto";
  field.style.height = `${Math.min(field.scrollHeight, 360)}px`;
  field.scrollTop = scrollTop;
  return content;
}
