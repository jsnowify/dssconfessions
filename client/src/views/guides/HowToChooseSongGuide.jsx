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
      <h2>Listen to the full song</h2>
      <p>A chorus might say exactly what you mean while the verses tell a different story. If you’re apologizing, put the apology in your own words.</p>
      <h2>Choose the recording</h2>
      <p>A live performance may feel different from the studio version. Check the artist and title on the preview before you <a href="/confess">post your dedication</a>.</p>
      <Related path={path} />
    </article>
  );
}
