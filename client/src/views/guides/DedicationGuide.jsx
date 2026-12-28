import { EDITORIAL_PAGES } from "../../seo/pages";
import { MESSAGE_PAIRS, SONG_GROUPS, spotifyTrack } from "../../content/songs";
import { Breadcrumb, Byline, Related } from "./GuideParts";

// All example notes and letters are original.
const articles = {
  "/guides/send-the-song-alternatives": {
    intro: <>Yes, Send the Song is turned off for now. When we checked on December 28, 2026, <a href="https://sendthesong.xyz/submit">its submit page</a> said “Submission is turned off”, “maybe for a while”, with no return date. If you want to post a message with a song today, you can do it on Say It Loud for free without an account.</>,
    table: {
      caption: "Checked on December 28, 2026",
      head: ["", "Say It Loud", "Send the Song", "The Unsent Project", "This Song Meant Me"],
      rows: [
        ["New posts", "Open", "Turned off", "Has a submit form", "Has an “Add your song” button"],
        ["What you post", "A message to someone, with a Spotify track", "Was a message with a song", "An unsent text to a first love, on a color you choose", "A song and the story of what it means to you"],
        ["Finding a post", "Search by name", "Search and browse are turned off", "Search the archive by name", "Browse or search the stories"],
      ],
    },
    sections: [
      ["What happened to Send the Song?", <>The site still opens, but you can’t post, search or browse. Its <a href="https://sendthesong.xyz/goodbye">goodbye note</a> thanks people for two years, says the team hopes to be back later and says all messages will be wiped from its servers. It doesn’t give a technical reason or a date. If you see an old card of yours on the home page, take a screenshot.</>],
      ["Why is Send the Song not working for me?", <>It isn’t your phone or your internet. The <a href="https://sendthesong.xyz/browse">browse page</a> says searching and browsing messages are disabled, so a name search won’t bring anything up. Clearing your cache won’t help.</>],
      ["Say It Loud: a message with a song", <>This one is ours. You write to a nickname, pick a Spotify track and post it on a public wall. If you allow replies, readers can answer with songs of their own. You also get a Delete Key, so you can take your post down later. We don’t notify the person, so <a href="/confess">post it</a> and share the link yourself.</>],
      ["The Unsent Project: a text to a first love", <><a href="https://theunsentproject.com/">The Unsent Project</a> collects text messages people never sent, each shown on a color. There’s no song. <a href="https://theunsentproject.com/about">Its about page</a> says every submission is reviewed by hand before it goes public, so yours won’t appear right away. You have to be at least 18 to enter.</>],
      ["This Song Meant Me: a story about a song", <><a href="https://www.thissongmeant.me/">This Song Meant Me</a> calls itself a music scrapbook. You add a song and write about what it means to you. Choose it when the story is about the song more than about a person.</>],
      ["What if only one person should read it?", "Then skip all of these and send a private message with a link to the song. Everything on a public wall can be read, copied and shared by strangers."],
      ["Who wrote this comparison?", "We make Say It Loud, so we have a stake in it. We have no connection to the other sites. We opened each one on the date above and wrote down only what its own pages say."],
    ],
    links: [["/confess", "Post a message with a song"]],
  },
  "/guides/confession-messages": {
    intro: "A good confession letter to a crush names one real moment, says how you feel and lets the other person off the hook. Copy one of the letters below and swap in your own details, or take a short message if a letter feels like too much.",
    letters: ["Confession letter examples for a crush", [
      ["The honest one", [
        "Hi. I’ve started this letter four times, so I’m just going to say it.",
        "I like you. I think it began the day you walked back in the rain to return my umbrella and then had none for yourself. You laughed about it. I went home and couldn’t stop thinking about that laugh.",
        "You don’t have to do anything with this. If you don’t feel the same way, I’ll still be glad I know you. I just didn’t want to keep acting like you’re only a friend to me when you’re the best part of my week.",
        "Whatever you say, or don’t say, we’re okay.",
      ]],
      ["The one for a friend", [
        "This is a bit scary to write, because you matter to me and I don’t want to make things weird.",
        "Somewhere between the late-night calls and the bad movies, I started liking you as more than a friend. I noticed it when something good happened to me and you were the first person I wanted to tell.",
        "If you only see me as a friend, I get it, and I want to keep that. Take your time. You can also pretend you never read this and send me a meme. I’ll understand.",
      ]],
      ["The short one for someone you barely know", [
        "Hello from the person who always sits two rows behind you.",
        "We’ve talked maybe three times. Every time, you asked a question and actually waited for the answer. That’s rarer than you’d think.",
        "I’d like to get to know you. If you’re up for coffee one of these days, I’d love that. If not, no hard feelings, and thank you for being kind.",
      ]],
    ]],
    sections: [
      ["Short messages for a crush", "Use these in a chat, on a note or on a post with a song.", [
        "I look for you first whenever I walk into a room.",
        "I laugh at your jokes a second too long. That’s how my friends found out.",
        "I like you. No pressure, no plan. I just got tired of pretending I don’t.",
        "You’re the first person I want to tell when something good happens.",
        "I couldn’t find the words, so I found a song.",
      ]],
      ["How do you write a confession letter?", "Start with a small thing that really happened, because it proves the letter is about them. Then say “I like you” in plain words, once. End by making it easy to say no. Three short paragraphs are plenty."],
      ["Should you give it to them or post it?", <>Hand it over or send it privately if you want an answer. Posting works when you mostly want to get it out. On Say It Loud the post is public and we don’t tell the person, so read <a href="/guides/is-it-safe-to-send-an-anonymous-confession">what a public post can reveal</a> first.</>],
      ["Messages for an ex or someone you lost touch with", "Write these for yourself first. If they’ve asked for space, keep the note private.", [
        "I’m not asking to go back. I only wanted to say you were good to me.",
        "I hope someone is making you laugh the way you made me laugh.",
        "This song came on today and I didn’t skip it.",
      ]],
      ["What should I leave out?", "Leave out full names, schools, workplaces, usernames and anything told to you in confidence. Avoid lines that demand an answer or make the other person responsible for how you feel."],
    ],
    links: [["/confess", "Post your message with a song"]],
  },
  "/guides/messages-for-boyfriend-or-girlfriend": {
    intro: "Here are sixteen messages for a boyfriend or girlfriend, each with one song that says the rest. Copy the message, change one detail so it sounds like the two of you, and send the song link right after it.",
    pairs: true,
    sections: [
      ["How do I make a message sound like me?", "Swap in one thing only you two would know: the snack, the jeepney route, the show you fell asleep to. One real detail beats three compliments."],
      ["Should I send the song first or the message first?", "Send the message, then the song. They’ll read your words while it loads and hear them again while it plays."],
      ["Can I post it instead of sending it?", <>You can <a href="/confess">post a message with a song</a> on Say It Loud and share the link with your partner. Anyone can read it, so use a nickname. For more tracks, see our <a href="/songs/love">OPM love songs</a>.</>],
    ],
    links: [["/confess", "Send a song with your message"]],
  },
  "/guides/paano-umamin-sa-crush": {
    intro: "Para umamin sa crush, magsimula sa isang totoong nangyari sa inyo, sabihin nang diretso na gusto mo siya, tapos bigyan mo siya ng space. Hindi kailangang mahaba o makata. Kung kinakabahan ka, kopyahin mo muna ang mga halimbawa dito at palitan ng sarili mong kuwento.",
    songsHeading: "Mga kanta na puwede mong isabay",
    letters: ["Confession letter para sa crush", [
      ["’Yung totoo lang", [
        "Hi. Pang-apat na draft ko na ’to, kaya didiretsuhin ko na.",
        "Gusto kita. Nagsimula yata ’to nung inabot mo sa ’kin ’yung payong mo kahit ikaw ’yung nabasa. Tinawanan mo lang. Ako, hindi na nakatulog.",
        "Wala kang kailangang gawin. Kung hindi tayo pareho ng nararamdaman, okay lang talaga. Ayoko lang na dumaan ’tong taon na hindi mo alam.",
        "Salamat sa pagbabasa. Kain ka na.",
      ]],
      ["Para sa kaibigan na nagustuhan mo", [
        "Uy, medyo seryoso ’to, kaya huwag mo muna akong asarin.",
        "Matagal na tayong magkaibigan at ayokong masira ’yon. Pero napansin ko na tuwing may magandang nangyayari sa ’kin, ikaw agad ’yung gusto kong sabihan. Hindi na yata pang-tropa lang ’to.",
        "Take your time. Kung kaibigan lang talaga, sabihin mo lang, tapos ililibre mo ’ko ng milk tea bilang danyos. Tropa pa rin tayo.",
      ]],
    ]],
    sections: [
      ["Paano umamin sa crush sa chat", "Mas madali sa chat kasi may oras kang mag-isip, pero madali ring ma-misread. Kumustahin mo muna siya, tapos isang buong message na lang ang ipadala mo, hindi sampung putol-putol. Huwag kang umamin nang alas-tres ng madaling araw. Pag na-seen ka, hayaan mo muna.", [
        "May sasabihin ako, tapos puwede mong i-seen lang. Gusto kita.",
        "Akala ko mawawala rin ’to. Three months na, ikaw pa rin.",
        "Honest lang, hindi ko talaga kailangan ng notes mo. Gusto lang kitang ka-chat.",
        "Hindi ako magaling sa ganito, kaya kanta na lang muna. Pakinggan mo hanggang dulo ha.",
        "Crush kita. ’Yun lang. Good luck sa exam mo bukas.",
      ]],
      ["Paano umamin nang personal", "Pumili ng oras na hindi siya nagmamadali at walang barkadang nakapaligid. Huwag sa harap ng maraming tao, kasi mahihirapan siyang sumagot nang totoo. Sabihin mo nang maikli, tapos huminga ka. Okay lang kung nanginginig ang boses mo.", [
        "May gusto lang akong sabihin bago ako mawalan ng lakas ng loob. Gusto kita.",
        "Hindi mo kailangang sumagot ngayon. Gusto ko lang na sa ’kin mo marinig.",
        "Puwede ba kitang yayaing kumain minsan? ’Yung tayong dalawa lang, hindi group date.",
      ]],
      ["Taglish messages na chill lang", "Para sa mga ayaw ng masyadong mabigat.", [
        "Not to be dramatic, pero gumaganda ang araw ko pag nandiyan ka.",
        "Lowkey hinahanap kita sa room kahit alam kong wala kang pasok.",
        "I like you, and hindi ’to dare.",
        "Kung may nagpapasaya na sa ’yo, sana ako rin minsan.",
      ]],
      ["Paano kung hindi ka niya gusto?", "Masakit, oo. Magpasalamat ka pa rin na sinabi niya nang maayos, tapos bigyan mo ng space ang sarili mo. Huwag nang mangulit at huwag magparinig sa story. Hindi nabawasan ang halaga mo dahil lang hindi kayo."],
      ["Puwede bang umamin nang anonymous?", <>Puwede. Sa Say It Loud, magsusulat ka ng message, pipili ng kanta sa Spotify at ipo-post mo nang walang account. Public ang post at hindi namin sasabihan ang crush mo, kaya ikaw ang magse-share ng link. Nickname lang ang ilagay mo, huwag buong pangalan.</>],
    ],
    links: [["/confess", "Mag-post ng confession na may kanta"]],
  },
  "/songs/love": {
    intro: "If you need one OPM love song to dedicate right now, pick “Araw-Araw” by Ben&Ben. It’s about choosing the same person every day, so it fits almost any couple. For something closer to your own story, the Tagalog and OPM picks below are grouped by who they’re for and how long you’ve been together.",
    sections: [
      ["What should I write with a love song?", <>Connect the song to one real thing. Try “This played on the ride home from our first trip, and I decided then that I wanted more of those.” If you’re stuck, borrow from these <a href="/guides/messages-for-boyfriend-or-girlfriend">messages for a boyfriend or girlfriend</a>.</>],
      ["How do I choose between two songs?", "Listen to both all the way to the end. A sweet chorus can sit on top of a break up story. Keep the one whose verses you’d be happy to have read back to you."],
      ["Is a public dedication a good idea?", "Ask yourself whether your partner likes public attention. If not, send the song in a private message. If you post it here, use a nickname only the two of you would recognize."],
    ],
    links: [["/confess", "Dedicate a song to your partner"]],
  },
  "/songs/missing-someone": {
    intro: "The right song depends on why the person is away. “Photograph” by Ed Sheeran suits long distance, “Multo” by Cup of Joe fits an ex you can’t shake, and “See You Again” by Wiz Khalifa and Charlie Puth is often used to remember someone who has died.",
    sections: [
      ["How do I say “I miss you” without making it heavy?", "Describe the gap instead of the pain. “I still order two coffees sometimes” says it without asking for anything back. Then let the song carry the rest."],
      ["What can I write to someone far away?", "If the person you love is in another city or country, mention one small thing you used to do together. You can send them the link to your post so you both have the same song to play."],
      ["Writing to someone who has died", "You don’t need a reason or an audience. Write to them by nickname, choose a song they loved and stop when you’re done. Keep it private if family members would rather not see it in public."],
    ],
    links: [["/confess", "Post a song for someone you miss"]],
  },
  "/guides/unsent-message-with-a-song": {
    intro: "An unsent message can help you name something you never said. Pick a song that brings back one moment, then write in a private notebook or notes app. You can finish the exercise there. Posting on Say It Loud makes the message public.",
    sections: [
      ["What belongs in “Messages I never sent”?", "Make three short entries. Start with what happened, then write what you felt and what you understand now. For example, “I changed the subject when you said you were leaving. I was scared. I wish I’d thanked you for telling me first.”"],
      ["Not sure how to start?", "Finish one of these lines and keep going until you run out of things to say.", [
        "I never told you that…",
        "The day I almost said something was…",
        "What I actually meant was…",
        "I’m still a little angry that…",
        "If I saw you tomorrow, I’d…",
      ]],
      ["An example of an unsent message", "I heard our song in the grocery today. I stood by the canned goods until it finished, like an idiot. I used to think I was waiting for you to apologize. I think I just wanted you to know it hurt. It hurts less now. I bought the coffee you like by accident, and I’m going to drink it anyway."],
      ["How do you pick the song?", <>Go for the song that takes you back to one specific day, even if the lyrics don’t match. If you’d like somewhere to start, see <a href="/songs/missing-someone">songs for someone you miss</a> or <a href="/songs/closure">moving on songs</a>.</>],
      ["Try the last-track test", "Play the song once while writing. When it ends, read the note in silence. Circle the sentence you still mean without the music. That sentence may be all you wanted to say."],
      ["What do you do with it after?", "You don’t have to do anything today. Put it away for a week and read it again. You may want to keep it, tear it up or say one line of it to the person. If writing it left you feeling worse, stop there and talk to someone you trust."],
      ["Should I post it?", "Keep it private if it contains someone else’s secret, if you need a particular person to respond or if they asked for space. If you choose to share, rewrite the note for strangers and remove names, dates and places."],
      ["What happens if you post it here?", <>Your message goes on a public wall with the song you chose. We don’t tell the person, but anyone can search the name you put in To, so use a nickname only the two of you would know, or write “To someone I used to know”. You can turn song replies off before you post. Save the Delete Key you get, because it’s the only way to take the post down yourself. <a href="/guides/is-it-safe-to-send-an-anonymous-confession">Read what a public post can reveal</a> first.</>],
    ],
    links: [["/confess", "Write a message with a song"]],
  },
  "/guides/school-confessions": {
    intro: "On a school confession website, a few details can identify a classmate even without a name. Before posting, imagine someone from your section reading it. If they could work out who you mean, remove the clues or keep the message private.",
    sections: [
      ["Could a classmate guess who it is?", "A jersey number, a club position and a particular bus route might each sound harmless. Together they can point to one person. Leave out sections, uniforms, schedules, screenshots and private conversations."],
      ["A safer way to thank someone", "Instead of naming the only student who stayed after rehearsal on Friday, try “You stayed when I was struggling. That made it easier to try again.” Choose a song that captures the feeling without naming the event."],
      ["Check these before you post", "Read your message once for each question. If any answer is yes, change that part.", [
        "Did I use a full name, a section or a student number?",
        "Would the date or the event tell people who was there?",
        "Am I repeating something they told me in private?",
        "Would I be embarrassed if a teacher read this aloud?",
        "Am I angry enough that I might regret this tomorrow?",
      ]],
      ["Can the school find out who posted?", <>We don’t ask for your name, email or school, so we have no list of who posted what. That isn’t a promise that nobody will work it out. Classmates can recognize a story, a joke or the way you type. Read <a href="/guides/is-it-safe-to-send-an-anonymous-confession">what an anonymous post can reveal</a>, including what the site stores.</>],
      ["What doesn’t belong on the wall?", <>Leave out rumors, accusations, grades, health problems and anything about who someone likes or dates that isn’t yours to tell. If something serious happened, like threats or abuse, a public post can make it harder to handle. Go to a parent, a guidance counselor or another adult you trust. Our <a href="/community-guidelines">Community Guidelines</a> cover the rest.</>],
      ["What if a post identifies me?", "Open the post and choose Report, then “This is about me and I want it removed”. Submit the report without repeating sensitive details. That reason marks the post for a moderator to review, though removal isn’t guaranteed. If you can’t open the post, use the contact option in the privacy policy."],
      ["What is a freedom wall?", "In the Philippines, a freedom wall is a place where students write what’s on their mind without signing it. It can be a real board on campus or a page online that posts messages people send in. Many online pages have an admin who picks what goes up. Say It Loud is different: your message goes up as soon as you post it, with a song attached, and you can delete it with your key. No school runs this site."],
      ["Who reads my report?", "A report here goes to the site’s moderators, not to your school. For a campus concern, contact a trusted staff member directly."],
    ],
    links: [["/community-guidelines", "Read the community guidelines"], ["/privacy", "Find removal and contact options"]],
  },
  "/songs/crush": {
    intro: "The best songs for your crush match how well you know each other. A playful track can say you’re interested without assuming the feeling is mutual. Before picking a big love song, ask whether you’d be comfortable hearing it from someone you’ve just met.",
    sections: [
      ["What song fits a new crush?", "If you’re still getting to know each other, try “Tingin” by Cup of Joe and Janine Teñoso. It suits the flutter of catching someone’s eye before either of you has admitted anything."],
      ["When a love song feels too big", "“Pasilyo” by SunKissed Lola imagines a wedding. That makes it a bold choice for two people who already talk about a future together. For a first hint, choose a track about curiosity instead."],
      ["Give them room to respond", "Try “I always look forward to our conversations. This song made me smile and think of you.” Skip the request for a public answer. If they don’t respond, leave it there."],
    ],
    links: [["/confess", "Send a song to your crush"]],
  },
  "/songs/friendship": {
    intro: "For a friendship song that says thank you, start with “Salamat” by Yeng Constantino in Tagalog or “Count on Me” by Bruno Mars in English. If the whole barkada is graduating, “Minsan” by Eraserheads was made for that kind of night. More picks are below, grouped by when you’d use them.",
    sections: [
      ["What should I write to a best friend?", "Pick one time they made your day easier. “Thanks for listening, even when I tell the same story again” says more than “best friends forever”, and nobody else could have written it for them."],
      ["Which part should I use for a story?", "Instagram gives you a short clip, so choose the line your friend would sing back at you. Put the photo first and keep the text to one line. The song does the talking."],
      ["Make a two-song time capsule", "Dedicate a track you both loved back then. If replies are open, invite your friend to add the song they’d choose for today. A pair of tracks can tell the story of how you’ve changed."],
    ],
    links: [["/confess", "Dedicate a song to a friend"]],
  },
  "/songs/apology": {
    intro: "An apology song can set the tone, but the apology needs your own words. Say what you did, acknowledge how it affected the other person and name one change you’ll make. If the disagreement was private, a public dedication could make things harder.",
    sections: [
      ["When does an apology song help?", "It helps when you’re ready to own the mistake. Try “Patawad” by Moira Dela Torre, whose title means “forgive me”. Write your apology before you choose the song, and don’t make forgiveness a condition."],
      ["Check what the song asks for", "A track like “Sorry” by Justin Bieber can sound like a request for another chance. If you only want to acknowledge harm, skip the romantic comeback and pick a quieter recording."],
      ["Try a specific apology", "“I interrupted you and made you feel unheard. I’m sorry. Next time I’ll let you finish before I answer.” Leave out the other person’s side of the story. If they asked for no contact, keep the draft to yourself."],
    ],
    links: [["/confess", "Post an apology with a song"]],
  },
  "/songs/closure": {
    intro: "For moving on, try “Tuloy Pa Rin” by Neocolours when you’re ready to feel lighter, or “Leaves” by Ben&Ben when you’re getting there slowly. If the break up is still fresh, skip to the second list. Nobody is timing you.",
    sections: [
      ["How do I use these songs to move on?", "Play one break up song and let it hurt. Then play one from the moving on list and do something with your hands: wash the dishes, fix your bag for tomorrow. Stop when the song stops."],
      ["Should I send one to my ex?", "Wait a day first. If you’re hoping for a reply, you’re probably not saying goodbye yet. If they asked you not to contact them, keep the song for yourself."],
      ["Finish the goodbye without a question", <>Try “I’m grateful for what we shared. I’m ready to leave it here.” Read it once. If you’re waiting for an answer, <a href="/guides/unsent-message-with-a-song">write it as an unsent message</a> and come back to it another day.</>],
    ],
    links: [],
  },
};

function SongLink({ title, artist, id }) {
  return <a href={spotifyTrack(id)} aria-label={`${title} by ${artist} on Spotify`}><strong>“{title}” by {artist}</strong></a>;
}

function Songs({ groups, heading }) {
  const total = groups.reduce((sum, [, songs]) => sum + songs.length, 0);
  return (
    <section>
      <h2>{heading || `${total} songs and when to use them`}</h2>
      <p className="text-body-sm text-(--ink-soft)">{heading ? "Bubukas sa Spotify ang bawat link." : "Each title opens in Spotify."}</p>
      {groups.map(([name, songs]) => (
        <div key={name || "all"}>
          {name && <h3>{name}</h3>}
          <ul className="editorial-list">
            {songs.map(([title, artist, note, id]) => (
              <li key={id}><SongLink title={title} artist={artist} id={id} />. {note}</li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function Letters({ letters: [heading, letters] }) {
  return (
    <section>
      <h2>{heading}</h2>
      {letters.map(([name, lines]) => (
        <div key={name}>
          <h3>{name}</h3>
          <blockquote className="editorial-letter">{lines.map(line => <p key={line}>{line}</p>)}</blockquote>
        </div>
      ))}
    </section>
  );
}

const Pairs = () => MESSAGE_PAIRS.map(([heading, pairs]) => (
  <section key={heading}>
    <h2>{heading}</h2>
    <ul className="editorial-list editorial-pairs">
      {pairs.map(([message, title, artist, id]) => (
        <li key={message}>“{message}”<br />Song: <SongLink title={title} artist={artist} id={id} /></li>
      ))}
    </ul>
  </section>
));

export default function DedicationGuide({ path }) {
  const { h1, label, dateModified, lang } = EDITORIAL_PAGES[path];
  const { intro, sections, links, table, letters, pairs, songsHeading } = articles[path];
  const songs = SONG_GROUPS[path] && <Songs groups={SONG_GROUPS[path]} heading={songsHeading} />;
  return (
    <article className="editorial">
      <Breadcrumb label={label} />
      <h1 className="font-script font-bold">{h1}</h1>
      <p className="text-body-lg geo-answer-box">{intro}</p>
      <Byline dateModified={dateModified} lang={lang} />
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
      {letters && <Letters letters={letters} />}
      {pairs && <Pairs />}
      {!lang && songs}
      {sections.map(([heading, text, examples]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          <p>{text}</p>
          {examples && <ul className="editorial-list">{examples.map(line => <li key={line}>“{line}”</li>)}</ul>}
        </section>
      ))}
      {lang && songs}
      {links.map(([href, text]) => (
        <p key={href}><a className="inline-flex min-h-11 items-center font-bold" href={href}>{text}</a></p>
      ))}
      <Related path={path} lang={lang} />
    </article>
  );
}
