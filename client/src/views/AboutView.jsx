export default function AboutView() {
  return (
    <article className="editorial">
      <h1 className="font-script font-bold">About Say It Loud</h1>
      <p className="text-body-lg geo-answer-box">Say It Loud is a place for the things we never got to say.</p>
      <p>Write a message, choose a song, and leave it for someone to find. It might be a confession, an apology, a goodbye, or just a thought you want to share.</p>
      <p>What started as a small community project has grown into a space for people from different parts of the world.</p>
      <h2>How it started</h2>
      <p><a href="https://snowi-cambronero.vercel.app/">Joshua “Snowi” Cambronero</a> built Say It Loud after discovering <a href="https://sendthesong.xyz">SendTheSong</a>. Its simple idea of pairing a message with music inspired this project.</p>
      <p>You can <a href="/browse">read what others have shared</a> or <a href="/confess">leave a song for someone</a>.</p>
    </article>
  );
}
