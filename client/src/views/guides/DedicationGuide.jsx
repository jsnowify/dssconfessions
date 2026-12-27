import { EDITORIAL_PAGES } from "../../seo/pages";
import { CREATOR_INFO } from "../../seo/identity";
import { SONG_PICKS } from "../../content/songs";

const choose = "/guides/how-to-choose-a-song-for-your-confession";
const safety = "/guides/is-it-safe-to-send-an-anonymous-confession";
const posting = "/guides/how-to-send-an-anonymous-song-confession";

// Titles identify recordings. All example notes are original.
const articles = {
  "/guides/send-the-song-alternatives": {
    intro: "Send the Song (sendthesong.xyz) has turned off new submissions, though its public wall was still online when we checked on December 27, 2026. To post a new anonymous message with a song, you can use Say It Loud for free without an account. For a text-only message to a first love, look at The Unsent Project.",
    table: {
      caption: "Checked on December 27, 2026",
      head: ["", "Say It Loud", "Send the Song", "The Unsent Project"],
      rows: [
        ["New posts", "Open", "Turned off", "Has a submit page"],
        ["What you post", "A message with a Spotify track", "A message with a Spotify track", "An unsent text message to a first love"],
        ["Search by name", "Yes", "Yes", "Yes"],
        ["Song replies", "Up to 500, if the author allows them", "None shown on the site", "None shown on the site"],
        ["Age notice", "None", "None shown on the site", "18 and over"],
      ],
    },
    sections: [
      ["Is Send the Song still working?", "Partly. You can open the site and browse older messages. Its submit page says new message submissions are disabled for now, “maybe for a while”, after two years of running. The team hasn’t given a return date there, so check the site for changes."],
      ["What’s different about Say It Loud?", "The idea is close: you write to someone, attach a song and post it publicly. The main difference is what happens next. If you allow replies, readers can answer with songs of their own and the post grows into a shared mixtape. You also get a Delete Key, so you can take your post down later."],
      ["When should I choose something else?", "Pick a direct message if only one person should read it. Every post on Say It Loud is public, and we don’t notify the person you wrote to. If you want a large archive to read through, The Unsent Project lists more than 850,000 submissions. Ours is much newer."],
      ["Where can I send a song with a message now?", "You can post on Say It Loud for free without an account. Enter a nickname for the person, write your message, choose a Spotify track and share the link. Anyone can read the post, so leave out full names and private details."],
      ["Who wrote this comparison?", "We make Say It Loud, so we have a stake in it. We have no connection to the other two sites. The table covers only what we could see on their public pages."],
    ],
    links: [["/confess", "Post a message with a song"], [posting, "See how posting works"], ["/guides/confession-messages", "Find words for your message"]],
  },
  "/guides/confession-messages": {
    intro: "A good confession message is short: name one moment, say how it made you feel, then let the other person off the hook. For example, “You saved me a seat on my first day. I’ve liked you since then. You don’t have to answer, I just wanted you to know.”",
    sections: [
      ["Confession messages for a crush", "Use these when the other person may not know how you feel.", [
        "I look for you first whenever I walk into a room.",
        "I laugh at your jokes a second too long. That’s how my friends found out.",
        "I like you. No pressure, no plan. I just got tired of pretending I don’t.",
      ]],
      ["Short messages to go with a song", "Let the track do most of the talking. One or two lines are enough.", [
        "I couldn’t find the words, so I found a song.",
        "You’re the first person I want to tell when something good happens.",
        "I’ve wanted to say this for a long time. Press play.",
        "Thank you for listening when I had no one else to talk to.",
      ]],
      ["Messages for someone you love", "Skip the big speech. Small, specific things sound more like you.", [
        "You make ordinary Tuesdays feel like something to look forward to.",
        "Thank you for staying patient while I learned how to talk about hard things.",
      ]],
      ["Messages for an ex or someone you lost touch with", "Write these for yourself first. If they’ve asked for space, keep the note private.", [
        "I’m not asking to go back. I only wanted to say you were good to me.",
        "I hope someone is making you laugh the way you made me laugh.",
        "This song came on today and I didn’t skip it.",
      ]],
      ["What should I leave out?", "Leave out full names, schools, workplaces, usernames and anything told to you in confidence. Avoid lines that demand an answer or make the other person responsible for how you feel."],
    ],
    links: [["/confess", "Post your message with a song"], ["/songs/crush", "Songs for your crush"], ["/songs/love", "Love songs to dedicate"], [safety, "Check what a public post can reveal"]],
  },
  "/songs/love": {
    intro: "For a partner, “Araw-Araw” by Ben&Ben is a safe first choice because it’s about choosing someone every day. Try “Palagi” by TJ Monterde for an anniversary, or “Pasilyo” by SunKissed Lola if you already talk about getting married. Match the song to where the relationship is now.",
    sections: [
      ["What should I write with a love song?", "Connect the song to one real thing. Try “This played on the ride home from our first trip, and I decided then that I wanted more of those.” One detail does more than a list of compliments."],
      ["What song should I dedicate to my girlfriend or boyfriend?", "If you’ve been together a long time, try “Palagi”. For a newer relationship, “Your Song” by Parokya Ni Edgar feels lighter. Listen to the whole track first to check that its story fits yours."],
      ["Is a public dedication a good idea?", "Ask yourself whether your partner likes public attention. If not, send the song in a private message. If you post it here, use a nickname only the two of you would recognize."],
    ],
    links: [["/confess", "Dedicate a song to your partner"], ["/songs/crush", "Songs for someone you’re not dating yet"], ["/songs/missing-someone", "Songs for a long-distance partner"]],
  },
  "/songs/missing-someone": {
    intro: "The right song depends on why the person is away. “Photograph” by Ed Sheeran suits long distance, “Multo” by Cup of Joe fits an ex you can’t shake, and “See You Again” by Wiz Khalifa and Charlie Puth is often used to remember someone who has died.",
    sections: [
      ["How do I say “I miss you” without making it heavy?", "Describe the gap instead of the pain. “I still order two coffees sometimes” says it without asking for anything back. Then let the song carry the rest."],
      ["What can I write to someone far away?", "If the person you love is in another city or country, mention one small thing you used to do together. You can send them the link to your post so you both have the same song to play."],
      ["Writing to someone who has died", "You don’t need a reason or an audience. Write to them by nickname, choose a song they loved and stop when you’re done. Keep it private if family members would rather not see it in public."],
    ],
    links: [["/guides/unsent-message-with-a-song", "Write a message you won’t send"], ["/songs/closure", "Songs for when you’re ready to let go"], ["/confess", "Post a song for someone you miss"]],
  },
  "/guides/unsent-message-with-a-song": {
    intro: "An unsent message can help you name something you never said. Pick a song that brings back one moment, then write in a private notebook or notes app. You can finish the exercise there. Posting on Say It Loud makes the message public.",
    sections: [
      ["What belongs in “Messages I never sent”?", "Make three short entries. Start with what happened, then write what you felt and what you understand now. For example, “I changed the subject when you said you were leaving. I was scared. I wish I’d thanked you for telling me first.”"],
      ["Try the last-track test", "Play the song once while writing. When it ends, read the note in silence. Circle the sentence you still mean without the music. That sentence may be all you wanted to say."],
      ["Should I post it?", "Keep it private if it contains someone else’s secret, if you need a particular person to respond or if they asked for space. If you choose to share, rewrite the note for strangers and remove names, dates and places."],
    ],
    links: [["/songs/closure", "Closure songs for a private goodbye"], [safety, "What a public confession can reveal"]],
  },
  "/guides/school-confessions": {
    intro: "On a school confession website, a few details can identify a classmate even without a name. Before posting, imagine someone from your section reading it. If they could work out who you mean, remove the clues or keep the message private.",
    sections: [
      ["Could a classmate guess who it is?", "A jersey number, a club position and a particular bus route might each sound harmless. Together they can point to one person. Leave out sections, uniforms, schedules, screenshots and private conversations."],
      ["A safer way to thank someone", "Instead of naming the only student who stayed after rehearsal on Friday, try “You stayed when I was struggling. That made it easier to try again.” Choose a song that captures the feeling without naming the event."],
      ["What if a post identifies me?", "Open the post and choose Report, then “This is about me and I want it removed”. Submit the report without repeating sensitive details. If you can’t open the post, use the contact option in the privacy policy."],
      ["Is this an official confession page for students?", "Say It Loud is an independent project. Anyone can read the public wall. A report here goes to site moderators, not your school. For a campus concern, contact a trusted staff member directly."],
    ],
    links: [["/dssc-confessions", "Read the community guidelines"], ["/privacy", "Find removal and contact options"]],
  },
  "/songs/crush": {
    intro: "The best songs for your crush match how well you know each other. A playful track can say you’re interested without assuming the feeling is mutual. Before picking a big love song, ask whether you’d be comfortable hearing it from someone you’ve just met.",
    sections: [
      ["What song fits a new crush?", "If you’re still getting to know each other, try “Tingin” by Cup of Joe and Janine Teñoso. It suits the flutter of catching someone’s eye before either of you has admitted anything."],
      ["When a love song feels too big", "“Pasilyo” by SunKissed Lola imagines a wedding. That makes it a bold choice for two people who already talk about a future together. For a first hint, choose a track about curiosity instead."],
      ["Give them room to respond", "Try “I always look forward to our conversations. This song made me smile and think of you.” Skip the request for a public answer. If they don’t respond, leave it there."],
    ],
    links: [[posting, "How to confess to your crush anonymously"], ["/confess", "Send a song to your crush"]],
  },
  "/songs/friendship": {
    intro: "A song for your best friend can thank them for something you usually take for granted. Pick a moment when they made your day easier. Then choose a track that fits the two of you, whether it’s a quiet thank-you or a noisy singalong.",
    sections: [
      ["A song for the friend who’s always there", "Try “Salamat” by Yeng Constantino if you want to say thank you. The title means “thank you” in Filipino. Add one simple memory, such as “Thanks for listening, even when I tell the same story again.”"],
      ["For friends going separate ways", "Try “Minsan” by Eraserheads when a group is moving on after graduation. Write about a small routine you’ll miss, like finding a seat together, without identifying the school or the group."],
      ["Make a two-song time capsule", "Dedicate a track you both loved back then. If replies are open, invite your friend to add the song they’d choose for today. A pair of tracks can tell the story of how you’ve changed."],
    ],
    links: [["/confess", "Dedicate a song to a friend"], ["/guides/school-confessions", "Protect a classmate’s privacy"]],
  },
  "/songs/apology": {
    intro: "An apology song can set the tone, but the apology needs your own words. Say what you did, acknowledge how it affected the other person and name one change you’ll make. If the disagreement was private, a public dedication could make things harder.",
    sections: [
      ["When does an apology song help?", "It helps when you’re ready to own the mistake. Try “Patawad” by Moira Dela Torre, whose title means “forgive me”. Write your apology before you choose the song, and don’t make forgiveness a condition."],
      ["Check what the song asks for", "A track like “Sorry” by Justin Bieber can sound like a request for another chance. If you only want to acknowledge harm, skip the romantic comeback and pick a quieter recording."],
      ["Try a specific apology", "“I interrupted you and made you feel unheard. I’m sorry. Next time I’ll let you finish before I answer.” Leave out the other person’s side of the story. If they asked for no contact, keep the draft to yourself."],
    ],
    links: [["/guides/unsent-message-with-a-song", "Write a private unsent message"], [choose, "Choose a dedication song"]],
  },
  "/songs/closure": {
    intro: "Closure songs can give you a way to say goodbye without reopening a conversation. Choose one song for what you miss and another for what comes next. Listen privately first, especially if the other person has asked you to stop reaching out.",
    sections: [
      ["When you’re letting go of a possibility", "Try “Kathang Isip” by Ben&Ben if you’re grieving what you imagined might happen. Write down one thing you hoped for and one thing you know for sure. Keep those two thoughts separate."],
      ["Which OPM song can help me move on?", "Try “Sa Hindi Pag-Alala” by Munimuni. When it ends, choose one small thing you’ll do for yourself tomorrow. You don’t have to send the song to anyone."],
      ["Finish the goodbye without a question", "Try “I’m grateful for what we shared. I’m ready to leave it here.” Read it once. If you’re waiting for an answer, save the note privately and come back to it another day."],
    ],
    links: [["/guides/unsent-message-with-a-song", "Write the message you never sent"], [safety, "Decide what to keep private"]],
  },
};

export default function DedicationGuide({ path }) {
  const { h1, label, dateModified } = EDITORIAL_PAGES[path];
  const { intro, sections, links, table } = articles[path];
  const songs = SONG_PICKS[path];
  return (
    <article className="editorial">
      <nav aria-label="Breadcrumb" className="text-body-sm mb-4">
        <a className="inline-flex items-center min-h-11" href="/">Home</a>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{label}</span>
      </nav>
      <h1 className="font-script font-bold">{h1}</h1>
      <p className="text-body-lg geo-answer-box">{intro}</p>
      <p className="text-meta text-(--ink-soft)">
        By <a href="/about">{CREATOR_INFO.name}</a>. Updated <time dateTime={dateModified}>
          {new Date(dateModified).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}
        </time>
      </p>
      {table && (
        <div className="editorial-table" role="region" aria-label="Site comparison" tabIndex={0}>
          <table>
            <caption>{table.caption}</caption>
            <thead><tr>{table.head.map(cell => cell ? <th key={cell} scope="col">{cell}</th> : <td key="corner" />)}</tr></thead>
            <tbody>
              {table.rows.map(([name, ...cells]) => (
                <tr key={name}><th scope="row">{name}</th>{cells.map((cell, i) => <td key={i}>{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {songs && (
        <section>
          <h2>{songs.length} songs and when to use them</h2>
          <ol className="editorial-list">
            {songs.map(([title, artist, note]) => (
              <li key={title}><strong>“{title}” by {artist}.</strong> {note}</li>
            ))}
          </ol>
        </section>
      )}
      {sections.map(([heading, text, examples]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          <p>{text}</p>
          {examples && <ul className="editorial-list">{examples.map(line => <li key={line}>“{line}”</li>)}</ul>}
        </section>
      ))}
      <ul>
        {links.map(([href, text]) => (
          <li key={href}><a className="inline-flex min-h-11 items-center" href={href}>{text}</a></li>
        ))}
      </ul>
    </article>
  );
}
