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
    h1: "Is Send the Song Down? What Happened and Where to Post Now",
    description: "Send the Song turned off posting, search and browsing, with no return date. See what its own pages say and three websites like it you can use now.",
    datePublished: "2026-12-27",
    dateModified: "2026-12-28",
    title: "Is Send the Song Down? What Happened and Alternatives",
  },
  "/guides/confession-messages": {
    label: "Confession Letters and Messages",
    h1: "Confession Letter and Messages for Your Crush to Copy",
    description: "Three full confession letter examples for a crush, plus short messages to copy for a chat, a note or a song. Includes how to write your own.",
    datePublished: "2026-12-27",
    dateModified: "2026-12-28",
    title: "Confession Letter and Messages for Your Crush to Copy",
  },
  "/songs/love": {
    label: "Love Songs to Dedicate",
    h1: "Tagalog and OPM Love Songs to Dedicate",
    description: "17 OPM and Tagalog love songs to dedicate to your boyfriend or girlfriend, for a new relationship, a monthsary or long distance, plus ’80s and ’90s picks.",
    datePublished: "2026-12-27",
    dateModified: "2026-12-28",
  },
  "/songs/missing-someone": {
    label: "Songs for Someone You Miss",
    h1: "Songs for Someone You Miss",
    description: "OPM and English songs for a long-distance partner, an old friend, an ex or someone who has died, with help writing the message.",
    datePublished: "2026-12-27",
    dateModified: "2026-12-28",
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
    description: "What a freedom wall is and how to post on a school confession website safely: check for identifying details, protect classmates and request removal.",
    datePublished: "2026-12-26",
    dateModified: "2026-12-28",
  },
  "/songs/crush": {
    label: "Songs for Your Crush",
    h1: "Songs for Your Crush: OPM Picks for a First Confession",
    title: "Songs for Your Crush: OPM Picks | Say It Loud",
    description: "Five OPM songs for your crush and one in English, from a playful hint to a direct confession, with a message that doesn’t push for an answer.",
    datePublished: "2026-12-26",
    dateModified: "2026-12-28",
  },
  "/songs/friendship": {
    label: "Friendship Songs",
    h1: "Friendship Songs: OPM, Tagalog and English Picks",
    title: "Friendship Songs: OPM, Tagalog and English | Say It Loud",
    description: "15 friendship songs for a best friend or the whole barkada: OPM and Tagalog, English, picks for an IG story, and songs for graduation or growing apart.",
    datePublished: "2026-12-26",
    dateModified: "2026-12-28",
  },
  "/songs/apology": {
    label: "Apology Songs",
    h1: "Apology Songs: How to Say Sorry With Music",
    description: "Choose an apology song, take responsibility in your own words and give the other person space. Includes an OPM pick and a sample apology.",
    datePublished: "2026-12-26",
    dateModified: "2026-12-28",
  },
  "/songs/closure": {
    label: "Moving On Songs",
    h1: "Moving On Songs: OPM and Tagalog Picks",
    description: "14 songs about moving on, mostly OPM and Tagalog. Break up songs for when it’s fresh, moving on songs for later, and a few for letting go of what might have been.",
    datePublished: "2026-12-26",
    dateModified: "2026-12-28",
  },
  "/guides/messages-for-boyfriend-or-girlfriend": {
    label: "Messages for a Boyfriend or Girlfriend",
    h1: "Messages for Your Boyfriend or Girlfriend, Each With a Song",
    title: "Messages for Your Boyfriend or Girlfriend, With Songs",
    description: "Sixteen good morning, monthsary, long distance and “I miss you” messages for a boyfriend or girlfriend. Each one comes with a song to send after it.",
    datePublished: "2026-12-28",
    dateModified: "2026-12-28",
  },
  "/guides/paano-umamin-sa-crush": {
    lang: "tl",
    label: "Paano Umamin sa Crush",
    h1: "Paano Umamin sa Crush: Confession Letter at Messages",
    title: "Paano Umamin sa Crush: Confession Letter at Messages",
    description: "Paano umamin sa crush sa chat o nang personal, may confession letter at Tagalog at Taglish messages na puwede mong kopyahin, pati kantang isasabay.",
    datePublished: "2026-12-28",
    dateModified: "2026-12-28",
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
