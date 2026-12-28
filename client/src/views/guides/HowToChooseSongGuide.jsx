import { GUIDE_PAGES } from "../../seo/pages";
import { Breadcrumb, Byline, Related } from "./GuideParts";

const path = "/guides/how-to-choose-a-song-for-your-confession";
const { label, dateModified } = GUIDE_PAGES[path];

export default function HowToChooseSongGuide() {
  return (
    <article className="editorial">
      <Breadcrumb label={label} />
      <h1 className="font-script font-bold">How to Choose a Song for Your Confession</h1>
      <p className="text-body-lg geo-answer-box">To choose a dedication song, write the one sentence you want someone to remember. Listen to the whole track and check whether it says more than you mean. A song about forever might be right for a partner and a little much for a first crush.</p>
      <Byline dateModified={dateModified} />
      <h2>What song fits a confession?</h2>
      <p>Decide what you want to say before you look for a track. A first confession needs a different song from a goodbye. These lists include Original Pilipino Music (OPM) along with some English songs.</p>
      <ul>
        <li><a className="inline-flex min-h-11 items-center" href="/songs/crush">Songs for your crush</a> when you’re ready to admit a feeling</li>
        <li><a className="inline-flex min-h-11 items-center" href="/songs/love">OPM love songs</a> to dedicate to a partner</li>
        <li><a className="inline-flex min-h-11 items-center" href="/songs/missing-someone">Songs for someone you miss</a>, near or far</li>
        <li><a className="inline-flex min-h-11 items-center" href="/songs/friendship">Friendship songs</a> for someone who made a hard week easier</li>
        <li><a className="inline-flex min-h-11 items-center" href="/songs/apology">Apology songs</a> to go with a specific apology</li>
        <li><a className="inline-flex min-h-11 items-center" href="/songs/closure">Moving on songs</a> for a chapter you’re closing</li>
      </ul>
      <h2>Start with a memory</h2>
      <p>Was there a song you played on the way home together? A familiar intro can bring back a moment you both remember.</p>
      <p>If nothing comes to mind, try one of these:</p>
      <ul className="editorial-list">
        <li>What was playing the last time you were in the same room?</li>
        <li>Which song did they send you, sing badly or complain about?</li>
        <li>Which song do you skip now because it reminds you of them?</li>
      </ul>
      <h2>Listen to the full song</h2>
      <p>A chorus might say exactly what you mean while the verses tell a different story. If you’re apologizing, put the apology in your own words.</p>
      <p>Read the lyrics once without the music. Look at who is speaking, who they’re speaking to and how it ends. “Pasilyo” by SunKissed Lola imagines a wedding, so it says a lot more than “I like you”. “Paubaya” by Moira Dela Torre lets someone go. It’s a beautiful song and a confusing one to send to a new crush.</p>
      <h2>Should the song be in Tagalog or English?</h2>
      <p>Use the language you’d speak to them in. If you text each other in Taglish, a Tagalog song with a short English note sounds like you. If they don’t understand the lyrics, write one line about what the song means to you.</p>
      <h2>What should you write with the song?</h2>
      <p>Let the song carry the feeling and use your message for the part only you know. Two or three sentences are enough.</p>
      <ul className="editorial-list">
        <li>For a crush: “This came on while I was walking home and I thought of your laugh.”</li>
        <li>For a friend: “You played this the whole week I couldn’t get out of bed. Thank you for coming over.”</li>
        <li>For someone you miss: “I still turn this up when it plays. I hope you do too.”</li>
      </ul>
      <h2>Choose the recording</h2>
      <p>A live performance may feel different from the studio version. Song search on Say It Loud shows five Spotify results at a time, so type the artist’s name with the title if you don’t see yours.</p>
      <p>Check the artist and title on the preview before you <a href="/confess">post your dedication</a>. You can’t swap the song later. To change it, you’d have to delete the post with your Delete Key and write a new one.</p>
      <Related path={path} />
    </article>
  );
}
