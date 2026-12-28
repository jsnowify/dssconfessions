// Keep in step with client/src/theme/themes.js (checked by themes.test.js).
const THEMES = [
  "default", "notebook", "vinyl", "summer",
  "love", "heartbroken", "miss-you", "friends",
  "eid", "church",
  "halloween", "christmas", "new-year", "fiesta", "graduation", "birthday",
];
const THEME_COLORS = ["pink", "sky", "mint", "lilac", "peach", "butter"];

// No theme means the original card design. Existing confessions stay that way.
function parseTheme({ theme, themeColor }) {
  if (theme === undefined || theme === null) return { columns: {} };
  if (!THEMES.includes(theme)) return { error: "Choose a card theme from the list." };
  if (theme !== "default") return { columns: { theme } };
  const color = themeColor ?? "pink";
  if (!THEME_COLORS.includes(color)) return { error: "Choose a card color from the list." };
  return { columns: { theme, theme_color: color } };
}

module.exports = { THEMES, THEME_COLORS, parseTheme };
