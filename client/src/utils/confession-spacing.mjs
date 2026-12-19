export function normalizeConfessionSpacing(text) {
  return text.replace(/[\p{Zs}\t]+/gu, " ");
}
