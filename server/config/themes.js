// Keep in step with client/src/theme/themes.js (checked by themes.test.js).
const THEMES = [
  "default", "notebook", "vinyl", "summer",
  "love", "heartbroken", "miss-you", "friends",
  "eid", "church",
  "halloween", "christmas", "new-year", "fiesta", "graduation", "birthday",
];
const THEME_COLORS = ["pink", "sky", "mint", "lilac", "peach", "butter"];
// Other themes: their own colors. The original artwork is stored as null.
const THEME_PALETTES = {
  notebook: ["rose", "mint", "lilac", "peach", "butter"],
  vinyl: ["rose", "sky", "mint", "peach", "butter"],
  summer: ["sunset", "lagoon", "mango"],
  love: ["red", "lavender", "peach"],
  heartbroken: ["dusk", "faded", "ash"],
  "miss-you": ["rose", "mint", "sunset"],
  friends: ["bubblegum", "sky", "lilac"],
  eid: ["gold", "night", "plum"],
  church: ["gold", "rose", "sage"],
  halloween: ["blood", "slime", "midnight"],
  christmas: ["evergreen", "gold", "frost"],
  "new-year": ["rose", "violet", "emerald"],
  fiesta: ["rosas", "langit", "dahon"],
  graduation: ["rose", "mint", "gold"],
  birthday: ["blueberry", "ube", "mint"],
};

// No theme means the original card design. Existing confessions stay that way.
function parseTheme({ theme, themeColor }) {
  if (theme === undefined || theme === null) return { columns: {} };
  if (!THEMES.includes(theme)) return { error: "Choose a card theme from the list." };
  if (theme !== "default") {
    // Older open tabs send "pink" with every theme, so other colors are ignored.
    return { columns: THEME_PALETTES[theme].includes(themeColor) ? { theme, theme_color: themeColor } : { theme } };
  }
  const color = themeColor ?? "pink";
  if (!THEME_COLORS.includes(color)) return { error: "Choose a card color from the list." };
  return { columns: { theme, theme_color: color } };
}

module.exports = { THEMES, THEME_COLORS, THEME_PALETTES, parseTheme };
