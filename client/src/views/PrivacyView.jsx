export default function PrivacyView() {
  return (
    <article className="editorial">
      <h1 className="font-script font-bold">Privacy Policy</h1>
      <p className="text-body-lg geo-answer-box">You can post without an account. Your message is public, and someone may recognize you from what you write.</p>
      <h2>What people can see</h2>
      <p>A confession shows the recipient, message, song, date and any sender name you choose. Leave the sender field blank to appear as Anonymous. Anyone can search for a recipient or share a link.</p>
      <p>Song replies are public too. Avoid including information you or someone else would want to keep private.</p>
      <h2>What the site stores</h2>
      <p>We store posts, replies, song details and Poke counts. We also keep search terms and counts for recipient searches that find a match. Popular searches may appear on Browse.</p>
      <p>Your browser remembers your reading preference and which posts and replies you’ve reported. Share images are created on your device.</p>
      <h2>Notifications</h2>
      <p>Notifications are off unless you turn them on. If you do, we store the notification address your browser gives us, its encryption keys, and whether you chose new confessions or replies to a specific confession. That links your browser to the confessions you follow, but not to your name.</p>
      <p>Notifications never include names or message text. They travel through your browser’s own service, such as Google, Apple, Mozilla or Microsoft. Turning off every notification deletes the stored address. We also delete it when your browser reports that it no longer works.</p>
      <h2>Abuse prevention and reports</h2>
      <p>The server uses your IP address to create coded values that limit requests and prevent repeated searches from inflating the counts. Reports use a separate coded value to check for repeated reports. The application stores those values for these checks instead of the raw address.</p>
      <p>Reports include the content being reported and the reason you select. Moderators can review reports and hide or remove content. A report does not guarantee removal.</p>
      <h2>Deleting a confession</h2>
      <p>When you post, you get a Delete Key. We store a hash of the key to check your request. Keep your copy private. We can’t recover it for you.</p>
      <p>Open your post and choose Delete this confession to use your key. Removing a post can’t erase screenshots or copies that other people have saved.</p>
      <h2>Other services</h2>
      <p>Spotify provides music search, album artwork and the embedded player. When your browser connects to Spotify or our hosting provider, they may process connection data under their own policies.</p>
      <h2>Questions or removal requests</h2>
      <p>Use Report on the confession or email <a href="mailto:joshuacambronero.personal@gmail.com">joshuacambronero.personal@gmail.com</a>. Include the post link and leave out your Delete Key.</p>
    </article>
  );
}
