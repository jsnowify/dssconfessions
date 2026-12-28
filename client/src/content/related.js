// Which pages each guide and song list points to. Every page here is linked from
// at least five others; scripts/seo-check.mjs counts them.
export const LINK_TEXT = {
  "/songs/crush": "Songs for your crush",
  "/songs/love": "OPM love songs to dedicate",
  "/songs/missing-someone": "Songs for someone you miss",
  "/songs/friendship": "Friendship songs for a best friend",
  "/songs/apology": "Apology songs that say sorry",
  "/songs/closure": "Moving on songs",
  "/guides/confession-messages": "Confession messages to copy",
  "/guides/send-the-song-alternatives": "Send the Song alternatives",
  "/guides/unsent-message-with-a-song": "How to write an unsent message with a song",
  "/guides/school-confessions": "Guide to anonymous school confessions",
  "/guides/how-to-send-an-anonymous-song-confession": "How to send an anonymous song",
  "/guides/how-to-choose-a-song-for-your-confession": "How to choose a dedication song",
  "/guides/is-it-safe-to-send-an-anonymous-confession": "What an anonymous post can reveal",
};

const send = "/guides/how-to-send-an-anonymous-song-confession";
const choose = "/guides/how-to-choose-a-song-for-your-confession";
const safe = "/guides/is-it-safe-to-send-an-anonymous-confession";
const messages = "/guides/confession-messages";
const alternatives = "/guides/send-the-song-alternatives";
const unsent = "/guides/unsent-message-with-a-song";
const school = "/guides/school-confessions";

export const RELATED = {
  "/songs/crush": [messages, "/songs/love", send, choose],
  "/songs/love": ["/songs/missing-someone", "/songs/crush", "/songs/apology", choose],
  "/songs/missing-someone": [unsent, "/songs/closure", "/songs/love", "/songs/friendship"],
  "/songs/friendship": [school, "/songs/apology", "/songs/missing-someone", "/songs/love", choose],
  "/songs/apology": [unsent, "/songs/friendship", "/songs/closure", school, choose],
  "/songs/closure": ["/songs/missing-someone", unsent, "/songs/apology", "/songs/friendship", safe],
  [messages]: ["/songs/crush", "/songs/love", alternatives, safe],
  [alternatives]: [send, unsent, messages, safe, school],
  [unsent]: ["/songs/closure", "/songs/missing-someone", "/songs/apology", messages, alternatives],
  [school]: [safe, "/songs/crush", "/songs/friendship", send, alternatives, "/songs/closure"],
  [send]: [messages, "/songs/crush", choose, safe, alternatives, school],
  [choose]: ["/songs/crush", "/songs/love", "/songs/friendship", "/songs/closure", send],
  [safe]: [school, send, unsent, messages, alternatives],
};
