import { PALETTES } from "./palettes.js";

// The ids are stored with each confession: never rename or remove one.
// sky: page gradient. land/landPhone: where the ground picture starts in the
// 1280x1362 and 390x1802 scenes. rim: space the outline needs around the card
// (top, side, bottom). bunting: height of the garland that repeats on wide screens.
export const THEMES = {
  default: { name: "Default", rim: [0, 3, 4] },
  notebook: { name: "Notebook", sky: ["#f6faff", "#fbfdff"], ground: "#cfe3ff", land: 671, landPhone: 846, rim: [15, 3, 4], bunting: 62 },
  vinyl: { name: "Vinyl", sky: ["#cbbaff", "#f3eeff"], ground: "#b9a4f3", land: 246, landPhone: 722, rim: [36, 3, 4] },
  summer: { name: "Summer", sky: ["#8fcfff", "#e6f6ff"], ground: "#ebd39a", land: 464, landPhone: 739, rim: [35, 14, 12] },
  love: { name: "Love", sky: ["#ffb3cc", "#ffe9f0"], ground: "#99d3b8", land: 568, landPhone: 782, rim: [24, 12, 13], bunting: 60 },
  heartbroken: { name: "Heartbroken", sky: ["#9fb4da", "#e3eaf6"], ground: "#92a7cb", land: 500, landPhone: 780, rim: [30, 10, 32] },
  "miss-you": { name: "Miss You", sky: ["#a3c9ff", "#eef5ff"], ground: "#99d3b8", land: 489, landPhone: 762, rim: [34, 4, 4], bunting: 24 },
  friends: { name: "Friends", sky: ["#ffdc73", "#fff6d8"], ground: "#99d3b8", land: 568, landPhone: 782, rim: [12, 8, 34], bunting: 50 },
  eid: { name: "Eid", sky: ["#8fd6bb", "#ecf9f3"], ground: "#6bbda0", land: 568, landPhone: 782, rim: [36, 10, 30] },
  church: { name: "Church", sky: ["#b3c4ff", "#f4f6ff"], ground: "#96cdaa", land: 568, landPhone: 782, rim: [38, 3, 4], bunting: 66 },
  halloween: { name: "Halloween", sky: ["#a58bee", "#ffbf8a"], ground: "#504296", land: 528, landPhone: 770, rim: [44, 14, 34], dark: true },
  christmas: { name: "Christmas", sky: ["#9fcdea", "#eef8fd"], ground: "#f1f1f3", land: 503, landPhone: 772, rim: [30, 8, 4], bunting: 72 },
  "new-year": { name: "New Year", sky: ["#97b0ff", "#ffdc91"], ground: "#2c3962", land: 408, landPhone: 732, rim: [38, 12, 12], dark: true, city: true },
  fiesta: { name: "Fiesta", sky: ["#ffd45c", "#fff4cf"], ground: "#80c192", land: 538, landPhone: 772, rim: [40, 14, 28], bunting: 34 },
  graduation: { name: "Graduation", sky: ["#a3c4ff", "#f0f5ff"], ground: "#92c78c", land: 568, landPhone: 782, rim: [36, 14, 32] },
  birthday: { name: "Birthday", sky: ["#ffb3cd", "#fff1f6"], ground: "#a9c9ff", land: 159, landPhone: 782, rim: [38, 15, 14], bunting: 56 },
};

export const THEME_GROUPS = [
  ["Simple", ["default", "notebook", "vinyl", "summer"]],
  ["Feelings", ["love", "heartbroken", "miss-you", "friends"]],
  ["Faith", ["eid", "church"]],
  ["Events", ["halloween", "christmas", "new-year", "fiesta", "graduation", "birthday"]],
];

export const COLORS = {
  pink: { name: "Pink", tint: "#ffbcd7", sky: ["#ffc4d9", "#fff0f5"], ground: "#ebbbce" },
  sky: { name: "Sky", tint: "#b3d2ff", sky: ["#bcd8ff", "#eff6ff"], ground: "#b6cdef" },
  mint: { name: "Mint", tint: "#aee9cf", sky: ["#b3ead0", "#effaf5"], ground: "#b0dbca" },
  lilac: { name: "Lilac", tint: "#cdbdff", sky: ["#cfc0ff", "#f5f1ff"], ground: "#c6bdef" },
  peach: { name: "Peach", tint: "#ffc8b0", sky: ["#ffcdb5", "#fff4ee"], ground: "#ebc7b8" },
  butter: { name: "Butter", tint: "#ffe689", sky: ["#ffe68c", "#fffaea"], ground: "#ebdb9d" },
};

// The choices shown for a theme. "original" is sent and stored as no color.
export const colorsOf = (theme) => theme === "default"
  ? Object.entries(COLORS).map(([id, { name, tint }]) => ({ id, name, card: [tint, tint] }))
  : Object.entries(PALETTES[theme]).map(([id, { name, card }]) => ({ id: id === "original" ? null : id, name, card }));

// Confessions posted before themes have none and keep their original design.
export function themeOf(data) {
  if (!data?.theme || !Object.hasOwn(THEMES, data.theme)) return null;
  const id = data.theme;
  const chosen = data.theme_color ?? "";
  if (id !== "default") {
    const theme = { ...THEMES[id], id, folder: `/themes/${id}` };
    if (chosen === "original" || !Object.hasOwn(PALETTES[id], chosen)) return theme;
    const { sky, ground, rule } = PALETTES[id][chosen];
    return {
      ...theme, sky, rule, color: chosen, shareSuffix: `-${chosen}`,
      ...(ground ? { ground, groundSuffix: `-${chosen}` } : {}),
    };
  }
  const color = Object.hasOwn(COLORS, chosen) ? chosen : "pink";
  return {
    ...THEMES.default, ...COLORS[color], name: "Default",
    id, color, folder: `/themes/default-${color}`, land: 568, landPhone: 782, plain: true,
  };
}
