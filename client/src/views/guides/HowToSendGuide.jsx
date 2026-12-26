import { SEND_STEPS } from "../../content/how-to-send";

export default function HowToSendGuide() {
  return (
    <article className="editorial">
      <h1 className="font-script font-bold">How to Send an Anonymous Song Confession</h1>
      <p className="text-body-lg geo-answer-box">Open <a href="/confess">Confess</a>, write a message and choose a Spotify song. Check the preview, decide whether to allow song replies and save your Delete Key after posting. Your message is public. Say It Loud doesn’t notify the recipient, so share the link yourself if you want them to see it.</p>
      {SEND_STEPS.map(({ name, text }) => (
        <section key={name}>
          <h2>{name}</h2>
          <p>{text}</p>
        </section>
      ))}
      <section lang="fil">
        <h2>Paano mag-confess sa crush gamit ang kanta?</h2>
        <p>Kung gusto mong mag-send ng song sa crush mo, pumili ng kantang tugma sa nararamdaman mo. Para mag-confess anonymously, iwanang blangko ang From. Huwag isama ang buong pangalan niya o mga detalyeng makakapagpakilala sa inyong dalawa. Makikita ng iba ang post.</p>
      </section>
      <p>Still deciding? Compare <a href="/songs/crush">songs for your crush</a> or try <a href="/guides/unsent-message-with-a-song">writing an unsent message</a> first.</p>
      <h2>How do I share the post?</h2>
      <p>Find your post on <a href="/browse">Browse</a> using the nickname you entered. Open it, choose Share and select Copy link. Anyone with the link can read the message and any public replies.</p>
      <p>Need help <a href="/guides/how-to-choose-a-song-for-your-confession">choosing a song</a>? You can also review <a href="/guides/is-it-safe-to-send-an-anonymous-confession">what to leave out</a> before posting.</p>
    </article>
  );
}
