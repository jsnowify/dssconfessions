// Update dateModified only when the visible copy changes.
// Dates come from the last commit that changed the copy.
export const GUIDE_PAGES = {
  "/guides/how-to-send-an-anonymous-song-confession": {
    label: "How to Send a Confession", datePublished: "2026-10-18", dateModified: "2026-12-27",
  },
  "/guides/how-to-choose-a-song-for-your-confession": {
    label: "Choose a Song", datePublished: "2026-10-18", dateModified: "2026-12-27",
  },
  "/guides/is-it-safe-to-send-an-anonymous-confession": {
    label: "Safety Guide", datePublished: "2026-10-18", dateModified: "2026-12-26",
  },
};
export const EDITORIAL_PAGES = {
  "/guides/send-the-song-alternatives": {
    label: "Send the Song Alternatives",
    h1: "Send the Song Alternatives: Where to Post Now",
    description: "Send the Song has turned off new submissions. Compare it with The Unsent Project and Say It Loud, and see where you can still post a message with a song.",
    datePublished: "2026-12-27",
    dateModified: "2026-12-27",
  },
  "/guides/confession-messages": {
    label: "Confession Message Examples",
    h1: "Confession Messages: Short Examples to Copy",
    description: "Copy or adapt short confession messages for a crush, partner, friend or ex. Includes a simple three-part formula and what to leave out.",
    datePublished: "2026-12-27",
    dateModified: "2026-12-27",
  },
  "/songs/love": {
    label: "Love Songs to Dedicate",
    h1: "Tagalog and OPM Love Songs to Dedicate",
    description: "Six OPM love songs to dedicate to a girlfriend, boyfriend or spouse, with a note on when each one fits and what to write with it.",
    datePublished: "2026-12-27",
    dateModified: "2026-12-27",
  },
  "/songs/missing-someone": {
    label: "Songs for Someone You Miss",
    h1: "Songs for Someone You Miss",
    description: "OPM and English songs for a long-distance partner, an old friend, an ex or someone who has died, with help writing the message.",
    datePublished: "2026-12-27",
    dateModified: "2026-12-27",
  },
  "/guides/unsent-message-with-a-song": {
    label: "An Unsent Message With a Song",
    h1: "How to Write an Unsent Message With a Song",
    description: "Turn a message you never sent into a private writing exercise. Choose a song, draft a note and decide whether it should stay private.",
    datePublished: "2026-12-26",
    dateModified: "2026-12-26",
  },
  "/guides/school-confessions": {
    label: "School Confessions",
    h1: "A Student’s Guide to Anonymous School Confessions",
    description: "Before posting on a school confession website, check for identifying details, protect classmates and learn how to request removal.",
    datePublished: "2026-12-26",
    dateModified: "2026-12-26",
  },
  "/songs/crush": {
    label: "Songs for Your Crush",
    h1: "Songs for Your Crush: OPM Picks for a First Confession",
    title: "Songs for Your Crush: OPM Picks | Say It Loud",
    description: "Choose between a playful hint and a direct confession. Compare two OPM songs for your crush and write a message without asking for an answer.",
    datePublished: "2026-12-26",
    dateModified: "2026-12-27",
  },
  "/songs/friendship": {
    label: "Songs for a Best Friend",
    h1: "Friendship Songs: OPM, Tagalog and English Picks",
    title: "Friendship Songs: OPM, Tagalog and English | Say It Loud",
    description: "Choose a song for a best friend who showed up when it mattered. Try a thank-you note or a dedication for a friend moving away.",
    datePublished: "2026-12-26",
    dateModified: "2026-12-27",
  },
  "/songs/apology": {
    label: "Apology Songs",
    h1: "Apology Songs: How to Say Sorry With Music",
    description: "Choose an apology song, take responsibility in your own words and give the other person space. Includes an OPM pick and a sample apology.",
    datePublished: "2026-12-26",
    dateModified: "2026-12-27",
  },
  "/songs/closure": {
    label: "Closure Songs",
    h1: "Closure Songs: OPM Picks for Saying Goodbye",
    description: "Find a goodbye song for letting go of what might have been. Try a private listening exercise before deciding whether to share anything.",
    datePublished: "2026-12-26",
    dateModified: "2026-12-27",
  },
};

// Every public page: the name the app uses for it, its address and heading.
const PAGES = [
  ["home", "/", "say it loud."],
  ["browse", "/browse", "Browse Song Dedications"],
  ["submit", "/confess", "Send a Song With a Message"],
  ["about", "/about", "About Say It Loud"],
  ["guidelines", "/community-guidelines", "Community Guidelines"],
  ["faq", "/faq", "Frequently Asked Questions"],
  ["privacy", "/privacy", "Privacy Policy"],
  ["guide-how-to-send", "/guides/how-to-send-an-anonymous-song-confession", "How to Send an Anonymous Song Confession"],
  ["guide-choose-song", "/guides/how-to-choose-a-song-for-your-confession", "How to Choose a Song for Your Confession"],
  ["guide-is-it-safe", "/guides/is-it-safe-to-send-an-anonymous-confession", "Is It Safe to Send an Anonymous Confession?"],
  ...Object.entries(EDITORIAL_PAGES).map(([path, { h1 }]) => [path, path, h1]),
];
export const VIEW_PATHS = Object.fromEntries(PAGES.map(([view, path]) => [view, path]));
export const PAGE_VIEWS = Object.fromEntries(PAGES.map(([view, path]) => [path, view]));
export const PAGE_HEADINGS = Object.fromEntries(PAGES.map(([, path, h1]) => [path, h1]));
