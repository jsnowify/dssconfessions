import { GUIDE_PAGES } from "../../seo/pages";
import { Breadcrumb, Byline, Related } from "./GuideParts";

const path = "/guides/is-it-safe-to-send-an-anonymous-confession";
const { label, dateModified } = GUIDE_PAGES[path];

export default function IsItSafeGuide() {
  return (
    <article className="editorial">
      <Breadcrumb label={label} />
      <h1 className="font-script font-bold">Is It Safe to Send an Anonymous Confession?</h1>
      <h2>Are anonymous confessions really anonymous?</h2>
      <p className="text-body-lg geo-answer-box">Leaving From blank hides your name on the card. Your story, song choice or nickname can still identify you to a reader. Posts and song replies are public, and anyone can copy them. Keep anything that needs to stay between two people off the wall.</p>
      <Byline dateModified={dateModified} />
      <h2>Is this confession site safe for a school story?</h2>
      <p>Start with the <a href="/guides/school-confessions">guide to anonymous school confessions</a>. If classmates could recognize someone who hasn’t agreed to be named, keep the note private.</p>
      <h2>Read it as a stranger would</h2>
      <p>A nickname, a date and a specific place together might identify someone. Remove details that could embarrass them or reveal where they live.</p>
      <h2>Plan for a public audience</h2>
      <p>People can copy a message or send its link to others. If only one person should read it, choose a private way to reach them.</p>
      <h2>If you change your mind</h2>
      <p>Save your Delete Key when you post. If someone else shares something about you, open their confession and choose Report. See the <a href="/community-guidelines">Community Guidelines</a> and <a href="/privacy">Privacy Policy</a> for more details.</p>
      <Related path={path} />
    </article>
  );
}
