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
      <h2>What does Say It Loud know about you?</h2>
      <p>We don’t ask for your name, email or phone number, and there’s no account. We store what you post: who it’s to, what you wrote, the song, the date and any name you put in From.</p>
      <p>To limit spam and repeated reports, the app turns your IP address into a coded value and saves that instead of the address itself. Our hosting provider and Spotify may handle connection data under their own policies. The <a href="/privacy">Privacy Policy</a> lists everything.</p>
      <h2>How can someone find your post?</h2>
      <ul className="editorial-list">
        <li>New posts appear on Home and Browse, where anyone can read them.</li>
        <li>Anyone can search the To name. Part of a name works too, so a search for “Ana” also finds “Mariana”.</li>
        <li>Anyone with the link can open it. When you paste the link in a chat, the preview shows Say It Loud and not your message.</li>
        <li>We tell search engines not to list individual confessions. That doesn’t stop someone from taking a screenshot.</li>
      </ul>
      <p>We don’t tell the person you wrote to. They’ll see it only if they come across it or someone sends it to them.</p>
      <h2>Is this confession site safe for a school story?</h2>
      <p>Start with the <a href="/guides/school-confessions">guide to anonymous school confessions</a>. If classmates could recognize someone who hasn’t agreed to be named, keep the note private.</p>
      <h2>Read it as a stranger would</h2>
      <p>A nickname, a date and a specific place together might identify someone. Remove details that could embarrass them or reveal where they live.</p>
      <p>Compare these two. “To Bea, who always sits by the window in our 7 a.m. class” tells a whole section who it is. “To the one by the window” says the same thing to the person who matters.</p>
      <p>Check your own side as well. A private joke, a favorite phrase or the song you always play can give you away faster than a name.</p>
      <h2>Plan for a public audience</h2>
      <p>People can copy a message or send its link to others. If only one person should read it, choose a private way to reach them.</p>
      <h2>If you change your mind</h2>
      <p>You get a Delete Key right after you post. Copy or download it before you close that window, because we can’t recover it. With the key, you can delete the post along with its song replies, or remove a single reply you don’t want there. You can’t edit a post.</p>
      <p>Deleting takes the post off this site. It can’t reach screenshots or copies someone already saved.</p>
      <h2>If someone posts about you</h2>
      <p>Open the confession, choose Report and pick “This is about me and I want it removed”. Reports like that are marked for a moderator to review. Separate reports from several people can also hide a post automatically. Removal isn’t guaranteed, so say briefly what identifies you.</p>
      <p>The <a href="/community-guidelines">Community Guidelines</a> explain what doesn’t belong here. If a post makes you feel unsafe, tell someone you trust and don’t wait for us.</p>
      <Related path={path} />
    </article>
  );
}
