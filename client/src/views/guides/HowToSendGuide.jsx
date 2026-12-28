import { SEND_STEPS } from "../../content/how-to-send";
import { GUIDE_PAGES } from "../../seo/pages";
import { Breadcrumb, Byline, Related } from "./GuideParts";

const path = "/guides/how-to-send-an-anonymous-song-confession";
const { label, dateModified } = GUIDE_PAGES[path];

export default function HowToSendGuide() {
  return (
    <article className="editorial">
      <Breadcrumb label={label} />
      <h1 className="font-script font-bold">How to Send an Anonymous Song Confession</h1>
      <p className="text-body-lg geo-answer-box">Open <a href="/confess">Confess</a>, write a message and choose a Spotify song. Check the preview, decide whether to allow song replies and save your Delete Key after posting. Your message is public. Say It Loud doesn’t notify the recipient, so share the link yourself if you want them to see it.</p>
      <Byline dateModified={dateModified} />
      {SEND_STEPS.map(({ name, text }) => (
        <section key={name}>
          <h2>{name}</h2>
          <p>{text}</p>
        </section>
      ))}
      <section>
        <h2>How do I confess to my crush with a song?</h2>
        <p>Pick a song that matches how you feel, then leave From blank so your name doesn’t appear. Don’t include your crush’s full name or details that could identify either of you. Other people can see the post.</p>
      </section>
      <p>Still deciding? Compare <a href="/songs/crush">songs for your crush</a>, borrow from these <a href="/guides/confession-messages">confession letters and messages</a> or try <a href="/guides/unsent-message-with-a-song">writing an unsent message</a> first.</p>
      <h2>How do I share the post?</h2>
      <p>Find your post on <a href="/browse">Browse</a> using the nickname you entered. Open it, choose Share and select Copy link. Anyone with the link can read the message and any public replies.</p>
      <p>Need help <a href="/guides/how-to-choose-a-song-for-your-confession">choosing a song</a>? You can also review <a href="/guides/is-it-safe-to-send-an-anonymous-confession">what to leave out</a> before posting.</p>
      <Related path={path} />
    </article>
  );
}
