// Which pages each guide and song list points to. Every page here is linked from
// at least five others; scripts/seo-check.mjs counts them.
export const LINK_TEXT = {
  "/songs/crush": "Songs for your crush",
  "/songs/love": "OPM love songs",
  "/songs/missing-someone": "Songs for someone you miss",
  "/songs/friendship": "Friendship songs",
  "/songs/apology": "Apology songs that say sorry",
  "/songs/closure": "Moving on songs",
  "/guides/confession-messages": "Confession letters for your crush",
  "/guides/send-the-song-alternatives": "Is Send the Song down?",
  "/guides/unsent-message-with-a-song": "How to write an unsent message with a song",
  "/guides/school-confessions": "Freedom walls and school confessions",
  "/guides/how-to-send-an-anonymous-song-confession": "How to send an anonymous song",
  "/guides/how-to-choose-a-song-for-your-confession": "How to choose a dedication song",
  "/guides/is-it-safe-to-send-an-anonymous-confession": "What an anonymous post can reveal",
  "/guides/messages-for-boyfriend-or-girlfriend": "Messages for a boyfriend or girlfriend",
  "/guides/paano-umamin-sa-crush": "Paano umamin sa crush (Tagalog)",
};

const send = "/guides/how-to-send-an-anonymous-song-confession";
const choose = "/guides/how-to-choose-a-song-for-your-confession";
const safe = "/guides/is-it-safe-to-send-an-anonymous-confession";
const messages = "/guides/confession-messages";
const alternatives = "/guides/send-the-song-alternatives";
const unsent = "/guides/unsent-message-with-a-song";
const school = "/guides/school-confessions";
const couple = "/guides/messages-for-boyfriend-or-girlfriend";
const tagalog = "/guides/paano-umamin-sa-crush";

export const RELATED = {
  "/songs/crush": [tagalog, messages, "/songs/love", send, choose],
  "/songs/love": [couple, "/songs/missing-someone", "/songs/crush", "/songs/apology", choose],
  "/songs/missing-someone": [couple, unsent, "/songs/closure", "/songs/love", "/songs/friendship"],
  "/songs/friendship": [school, "/songs/apology", "/songs/missing-someone", "/songs/love", choose],
  "/songs/apology": [unsent, "/songs/friendship", "/songs/closure", couple, choose],
  "/songs/closure": ["/songs/missing-someone", unsent, "/songs/apology", "/songs/friendship", safe],
  [messages]: [tagalog, "/songs/crush", couple, alternatives, safe],
  [alternatives]: [send, unsent, messages, safe, school],
  [unsent]: ["/songs/closure", "/songs/missing-someone", "/songs/apology", messages, alternatives],
  [school]: [safe, "/songs/friendship", tagalog, alternatives, "/songs/closure"],
  [send]: [messages, tagalog, choose, alternatives, school],
  [choose]: ["/songs/closure", "/songs/friendship", couple, tagalog, send],
  [safe]: [school, send, unsent, messages, alternatives],
  [couple]: ["/songs/love", "/songs/missing-someone", "/songs/apology", messages, tagalog],
  [tagalog]: ["/songs/crush", messages, couple, send, school],
};
