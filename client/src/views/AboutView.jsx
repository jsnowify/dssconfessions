import { CANONICAL_DEFINITION } from "../seo/identity";

export default function AboutView() {
  return (
    <article className="editorial">
      <h1 className="font-script font-bold">About Say It Loud</h1>
      <p className="text-body-lg geo-answer-box">{CANONICAL_DEFINITION}</p>
      <h2>Who can read a dedication?</h2>
      <p>Anyone can read it. Leave From blank to appear as Anonymous, but remember that someone may recognize a shared memory or song. Skip names and details that could identify someone else.</p>
      <p>If a post is about you, <a href="/faq#how-to-report-confession">request removal</a>. If you wrote it, keep your Delete Key private so you can remove it yourself.</p>
      <h2>How it started</h2>
      <p><a href="https://snowi-cambronero.vercel.app/">Joshua “Snowi” Cambronero</a> created Say It Loud as a place to share the things we find easier to say with music.</p>
      <p>Say It Loud began as an independent student project in the Philippines. It has no official connection to any school.</p>
      <p>See <a href="/guides/how-to-send-an-anonymous-song-confession">how it works</a>, <a href="/browse">browse public messages</a> or <a href="/confess">leave a song for someone</a>.</p>
    </article>
  );
}
