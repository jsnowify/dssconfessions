// Color choices for each theme. The first one is the original artwork and is
// stored as no color; the other ids are stored with confessions, so never
// rename or remove one. After changing a sky or ground, run
// `node scripts/build-theme-colors.mjs` to redraw the pictures.
// card: the paper's two tints. swap: other card colors to replace.
// sky/ground: the opened page. Grass, sand, snow and buildings keep their colors.
const PASTELS = [
  // "rose", not "pink": older open tabs send "pink" with every theme.
  ["rose", "Pink", "#ffbcd7", "#f07aa8", ["#ffc4d9", "#fff0f5"], ["#fff6fa", "#ffd9e6"], "#f3a6c2"],
  ["sky", "Sky", "#b3d2ff", "#5b98ee", ["#bcd8ff", "#eff6ff"], ["#f6faff", "#cfe3ff"], "#97bdf2"],
  ["mint", "Mint", "#aee9cf", "#45b886", ["#b3ead0", "#effaf5"], ["#f3fcf8", "#cdefe0"], "#8dd3b4"],
  ["lilac", "Lilac", "#cdbdff", "#8f73ea", ["#cfc0ff", "#f5f1ff"], ["#f9f6ff", "#e0d6ff"], "#b9a4f3"],
  ["peach", "Peach", "#ffc8b0", "#f0875a", ["#ffcdb5", "#fff4ee"], ["#fff8f4", "#ffdfd0"], "#f2b08f"],
  ["butter", "Butter", "#ffe689", "#dca91a", ["#ffe68c", "#fffaea"], ["#fffbec", "#fff0bd"], "#ebcb6c"],
];
const pastels = (original, build) => Object.fromEntries(PASTELS.map(([id, name, tint, line, sky, pale, deep]) =>
  id === original ? ["original", { name, card: [tint, tint] }] : [id, { name, card: [tint, tint], ...build({ tint, line, sky, pale, deep }) }]));

export const PALETTES = {
  notebook: pastels("sky", ({ tint, line, pale }) => ({
    swap: { "#b3d2ff": tint, "#5b98ee": line }, sky: [pale[0], "#fffefd"], ground: pale[1], rule: tint,
  })),
  vinyl: pastels("lilac", ({ tint, line, sky, deep }) => ({
    swap: { "#cdbdff": tint, "#8f73ea": line }, sky, ground: deep,
  })),
  summer: {
    original: { name: "Beach", card: ["#ffe9a6", "#cfeffa"] },
    sunset: { name: "Sunset", card: ["#ffd0b0", "#ffd0e0"], swap: { "#7fd0ee": "#f79cb4", "#ffd44d": "#ffb347" }, sky: ["#ffa58f", "#ffe6bd"] },
    lagoon: { name: "Lagoon", card: ["#b5ecdd", "#e0f8ef"], swap: { "#7fd0ee": "#5fcfb8" }, sky: ["#83dccf", "#e6faf4"] },
    mango: { name: "Mango", card: ["#ffd985", "#ffe8cc"], sky: ["#ffd26a", "#fff4d6"] },
  },
  love: {
    original: { name: "Pink", card: ["#ffbcd7", "#ffcfe1"] },
    red: { name: "Red rose", card: ["#ffb0b0", "#ffc4c2"], swap: { "#ffd0e2": "#ffcfcc", "#ee6f9f": "#e0525f", "#ff6b6b": "#e8434f" }, sky: ["#ff9f9f", "#ffe7e3"] },
    lavender: { name: "Lavender", card: ["#cdbdff", "#dccfff"], swap: { "#ffd0e2": "#e0d6ff", "#ee6f9f": "#8f73ea", "#ff6b6b": "#ee6f9f" }, sky: ["#c9b6ff", "#f3edff"] },
    peach: { name: "Peach", card: ["#ffc8b0", "#ffd6c4"], swap: { "#ffd0e2": "#ffdccc", "#ee6f9f": "#f0875a" }, sky: ["#ffc0a3", "#fff0e6"] },
  },
  heartbroken: {
    original: { name: "Rainy", card: ["#bccae6", "#ffd3dd"] },
    dusk: { name: "Dusk", card: ["#cbbce9", "#ffd3dd"], sky: ["#b09fd6", "#eee6f6"] },
    faded: { name: "Faded rose", card: ["#ecc4ce", "#d3d9ea"], sky: ["#d6a6b7", "#f6e6ea"] },
    ash: { name: "Ash", card: ["#d0d4dd", "#ebe4e7"], sky: ["#aeb4c0", "#ebedf1"] },
  },
  "miss-you": {
    original: { name: "Airmail", card: ["#cfe3ff", "#ffe1e6"] },
    rose: { name: "Rose", card: ["#ffd3e2", "#fff0d8"], swap: { "#5b98ee": "#a98bf0", "#ff6b6b": "#ee6f9f" }, sky: ["#ffbfd6", "#fff1f6"] },
    mint: { name: "Mint", card: ["#cdefe0", "#fff2cf"], swap: { "#5b98ee": "#45b886" }, sky: ["#a5e0c6", "#eefaf4"] },
    sunset: { name: "Sunset", card: ["#ffdcc8", "#ffeec2"], swap: { "#ff6b6b": "#ff8a5c" }, sky: ["#ffc7a6", "#fff3ea"] },
  },
  friends: {
    original: { name: "Sunshine", card: ["#ffe9a6", "#cdefe0"] },
    bubblegum: { name: "Bubblegum", card: ["#ffd0e2", "#dcd0ff"], sky: ["#ffb8d3", "#ffeef5"] },
    sky: { name: "Sky", card: ["#c9dfff", "#cdefe0"], sky: ["#a8ccff", "#eef5ff"] },
    lilac: { name: "Lilac", card: ["#d8caff", "#ffd9e8"], sky: ["#c9b8ff", "#f4f0ff"] },
  },
  eid: {
    original: { name: "Emerald", card: ["#aee9cf", "#d5f3e5"] },
    gold: { name: "Gold", card: ["#ffe59b", "#fff4d2"], swap: { "#2f9e78": "#b8860b" }, sky: ["#ffd98a", "#fff6df"] },
    night: { name: "Night blue", card: ["#b9ccff", "#dfe8ff"], swap: { "#2f9e78": "#3f62c0" }, sky: ["#8ea6e8", "#e8eefc"] },
    plum: { name: "Plum", card: ["#d2c1ff", "#ebe3ff"], swap: { "#2f9e78": "#7a5cd0" }, sky: ["#b7a0ee", "#f2edff"] },
  },
  church: {
    original: { name: "Morning", card: ["#fff6d6", "#eaf1ff"] },
    gold: { name: "Gold", card: ["#ffe9a0", "#fff8e0"], sky: ["#ffdf94", "#fff8e6"] },
    rose: { name: "Rose", card: ["#ffd9e3", "#f3eaff"], sky: ["#ffc2d1", "#fff3f6"] },
    sage: { name: "Sage", card: ["#cdeeda", "#f2f8e2"], sky: ["#a9dfc4", "#f0faf4"] },
  },
  halloween: {
    original: { name: "Twilight", card: ["#ffcf9f", "#d9ccff"] },
    blood: { name: "Blood moon", card: ["#ffb9ae", "#f0c9dd"], sky: ["#d8707c", "#ffc08f"] },
    slime: { name: "Slime", card: ["#c9eda8", "#d9ccff"], sky: ["#8fd08a", "#ebeaa0"] },
    midnight: { name: "Midnight", card: ["#bccaf5", "#d9ccff"], sky: ["#7484d4", "#c9b6f2"] },
  },
  christmas: {
    original: { name: "Candy cane", card: ["#ffd4d4", "#cdefe0"] },
    evergreen: { name: "Evergreen", card: ["#c6ecd6", "#f0f7da"], swap: { "#f0555f": "#3f9f6e" }, sky: ["#a3d9bd", "#eefaf3"] },
    gold: { name: "Gold", card: ["#ffecb0", "#ffe3cf"], swap: { "#f0555f": "#e0ab2b" }, sky: ["#ffdc94", "#fff7e4"] },
    frost: { name: "Frosty lilac", card: ["#d9d1ff", "#d6e6ff"], swap: { "#f0555f": "#8f83e0" }, sky: ["#b9b8ee", "#f1f0ff"] },
  },
  "new-year": {
    original: { name: "Midnight gold", card: ["#cfe3ff", "#ffe689"] },
    rose: { name: "Rose gold", card: ["#ffcfd9", "#ffe2c0"], swap: { "#b8860b": "#c46a7a" }, sky: ["#f0a0bb", "#ffd9b0"] },
    violet: { name: "Violet", card: ["#d5c7ff", "#ffd6ea"], swap: { "#b8860b": "#8f73ea" }, sky: ["#9c88ea", "#ffc3dc"] },
    emerald: { name: "Emerald", card: ["#bdecd8", "#ffeeb0"], swap: { "#b8860b": "#2f9e78" }, sky: ["#7fcdb4", "#ffe9a8"] },
  },
  fiesta: {
    original: { name: "Sunny", card: ["#ffe689", "#ffd9e8"] },
    rosas: { name: "Rosas", card: ["#ffc4db", "#ffecbd"], swap: { "#ff6b6b": "#ee6f9f" }, sky: ["#ffadca", "#fff0f5"] },
    langit: { name: "Langit", card: ["#c2dbff", "#fff0b8"], swap: { "#ff6b6b": "#5b98ee", "#5b98ee": "#ff6b6b" }, sky: ["#9cc8ff", "#eef6ff"] },
    dahon: { name: "Dahon", card: ["#c3edd0", "#fff0b0"], swap: { "#ff6b6b": "#45b886", "#45b886": "#ff6b6b" }, sky: ["#a2dfb8", "#f0faf0"] },
  },
  graduation: {
    original: { name: "Classic", card: ["#fff2b8", "#fff6d6"] },
    rose: { name: "Rose", card: ["#ffd9e2", "#fff0f2"], swap: { "#ffe08a": "#ffb9ca", "#dca91a": "#d0607a" }, sky: ["#ffbccb", "#fff2f5"] },
    mint: { name: "Mint", card: ["#cdf0df", "#eefaf3"], swap: { "#ffe08a": "#9fdcbf", "#dca91a": "#2f9e78" }, sky: ["#a6e0c8", "#effaf5"] },
    gold: { name: "Gold", card: ["#ffe28a", "#fff3c4"], swap: { "#ffe08a": "#ffcb4a" }, sky: ["#ffdb80", "#fff8e3"] },
  },
  birthday: {
    original: { name: "Strawberry", card: ["#fff2b8", "#ffe1d3"] },
    blueberry: { name: "Blueberry", card: ["#d3e4ff", "#e6ddff"], swap: { "#ffbcd7": "#a9c9ff", "#b3d2ff": "#ffbcd7" }, sky: ["#a9ccff", "#eff6ff"] },
    ube: { name: "Ube", card: ["#e0d3ff", "#fff0d8"], swap: { "#ffbcd7": "#c3aefc", "#b3d2ff": "#ffe689" }, sky: ["#c8b6ff", "#f4f0ff"] },
    mint: { name: "Mint choco", card: ["#cdf2e0", "#ffeeda"], swap: { "#ffbcd7": "#9fe0c2", "#b3d2ff": "#ffe689" }, sky: ["#a8e6cb", "#effaf5"] },
  },
};
