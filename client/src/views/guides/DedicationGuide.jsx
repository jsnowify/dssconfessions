import { EDITORIAL_PAGES } from "../../seo/pages";

const choose = "/guides/how-to-choose-a-song-for-your-confession";
const safety = "/guides/is-it-safe-to-send-an-anonymous-confession";
const posting = "/guides/how-to-send-an-anonymous-song-confession";

// Titles identify recordings. All example notes are original.
const articles = {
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
      ["Anong kanta ang bagay sa crush mo?", "Kung nagkakakilala pa lang kayo, subukan ang “Tingin” nina Cup of Joe at Janine Teñoso. Bagay ito sa kilig ng mga sandaling nagkakatitigan kayo pero wala pang umaamin.", "fil"],
      ["When a love song feels too big", "“Pasilyo” by SunKissed Lola imagines a wedding. That makes it a bold choice for two people who already talk about a future together. For a first hint, choose a track about curiosity instead."],
      ["Give them room to respond", "Try “I always look forward to our conversations. This song made me smile and think of you.” Skip the request for a public answer. If they don’t respond, leave it there."],
    ],
    links: [[posting, "How to confess to your crush anonymously"], ["/confess", "Send a song to your crush"]],
  },
  "/songs/friendship": {
    intro: "A song for your best friend can thank them for something you usually take for granted. Pick a moment when they made your day easier. Then choose a track that fits the two of you, whether it’s a quiet thank-you or a noisy singalong.",
    sections: [
      ["Kanta para sa kaibigan na laging nandiyan", "Subukan ang “Salamat” ni Yeng Constantino kung gusto mong magpasalamat. Isama ang isang simpleng alaala sa mensahe mo. Halimbawa, “Salamat sa pakikinig kahit paulit-ulit ang kuwento ko.”", "fil"],
      ["For friends going separate ways", "Try “Minsan” by Eraserheads when a group is moving on after graduation. Write about a small routine you’ll miss, like finding a seat together, without identifying the school or the group."],
      ["Make a two-song time capsule", "Dedicate a track you both loved back then. If replies are open, invite your friend to add the song they’d choose for today. A pair of tracks can tell the story of how you’ve changed."],
    ],
    links: [["/confess", "Dedicate a song to a friend"], ["/guides/school-confessions", "Protect a classmate’s privacy"]],
  },
  "/songs/apology": {
    intro: "An apology song can set the tone, but the apology needs your own words. Say what you did, acknowledge how it affected the other person and name one change you’ll make. If the disagreement was private, a public dedication could make things harder.",
    sections: [
      ["Kailan bagay ang kanta pang-sorry?", "Kung handa kang umako ng pagkakamali, pakinggan ang “Patawad” ni Moira Dela Torre. Isulat muna ang paghingi mo ng tawad bago mo piliin ang kanta. Iwasang gawing kondisyon ang pagpapatawad nila.", "fil"],
      ["Check what the song asks for", "A track like “Sorry” by Justin Bieber can sound like a request for another chance. If you only want to acknowledge harm, skip the romantic comeback and pick a quieter recording."],
      ["Try a specific apology", "“I interrupted you and made you feel unheard. I’m sorry. Next time I’ll let you finish before I answer.” Leave out the other person’s side of the story. If they asked for no contact, keep the draft to yourself."],
    ],
    links: [["/guides/unsent-message-with-a-song", "Write a private unsent message"], [choose, "Choose a dedication song"]],
  },
  "/songs/closure": {
    intro: "Closure songs can give you a way to say goodbye without reopening a conversation. Choose one song for what you miss and another for what comes next. Listen privately first, especially if the other person has asked you to stop reaching out.",
    sections: [
      ["When you’re letting go of a possibility", "Try “Kathang Isip” by Ben&Ben if you’re grieving what you imagined might happen. Write down one thing you hoped for and one thing you know for sure. Keep those two thoughts separate."],
      ["Anong OPM song ang puwedeng pakinggan para maka-move on?", "Subukan ang “Sa Hindi Pag-Alala” ng Munimuni. Pagkatapos makinig, pumili ng isang maliit na bagay na gagawin mo para sa sarili mo bukas. Hindi mo kailangang ipadala ang kanta.", "fil"],
      ["Finish the goodbye without a question", "Try “I’m grateful for what we shared. I’m ready to leave it here.” Read it once. If you’re waiting for an answer, save the note privately and come back to it another day."],
    ],
    links: [["/guides/unsent-message-with-a-song", "Write the message you never sent"], [safety, "Decide what to keep private"]],
  },
};

export default function DedicationGuide({ path }) {
  const { h1, label } = EDITORIAL_PAGES[path];
  const { intro, sections, links } = articles[path];
  return (
    <article className="editorial">
      <nav aria-label="Breadcrumb" className="text-body-sm mb-4">
        <a className="inline-flex items-center min-h-11" href="/">Home</a>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{label}</span>
      </nav>
      <h1 className="font-script font-bold">{h1}</h1>
      <p className="text-body-lg geo-answer-box">{intro}</p>
      {sections.map(([heading, text, lang]) => (
        <section key={heading} lang={lang}>
          <h2>{heading}</h2>
          <p>{text}</p>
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
