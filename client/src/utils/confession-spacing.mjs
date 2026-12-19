// Keep pending spaces and line breaks at the cursor until submission.
export function normalizeWhitespace(text) {
  return text
    .replace(/\r\n?|[\u2028\u2029]/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n");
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
