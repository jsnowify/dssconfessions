import { useState, useEffect } from "react";
import { FAQ_ITEMS } from "../content/faq";

export default function FaqView() {
  const [openItems, setOpenItems] = useState(() => new Set([FAQ_ITEMS[0].id]));

  // Handle direct hash navigation
  useEffect(() => {
    const handleHash = () => {
      if (typeof window === "undefined" || !window.location.hash) return;
      const hashId = window.location.hash.replace(/^#/, "");
      if (FAQ_ITEMS.some((item) => item.id === hashId)) {
        setOpenItems((prev) => new Set([...prev, hashId]));
        requestAnimationFrame(() => {
          const el = document.getElementById(hashId);
          if (el) {
            el.scrollIntoView({
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
                block: "start",
              });
          }
        });
      }
    };

    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  const toggleItem = (id) => {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <article className="editorial">
      <h1 className="font-script font-bold">Frequently Asked Questions</h1>
      <p className="text-body-lg text-(--ink-soft) geo-answer-box">
        Quick answers on posting anonymously, song dedications, privacy, and replies.
      </p>
      {FAQ_ITEMS.map(({ id, question, answer, lang }) => {
        const open = openItems.has(id);
        return (
          <section key={id} id={id} className="faq-row" lang={lang}>
            <h2>
              <button type="button" id={"faq-btn-" + id}
                aria-expanded={open} aria-controls={"faq-panel-" + id}
                onClick={() => toggleItem(id)}>
                {question}
                <span aria-hidden="true">{open ? "−" : "+"}</span>
              </button>
            </h2>
            <div id={"faq-panel-" + id} hidden={!open}>
              <p>{answer}</p>
            </div>
          </section>
        );
      })}
      <h2>Guides</h2>
      <ul>
        <li><a className="inline-flex items-center min-h-11" href="/guides/unsent-message-with-a-song">Writing an unsent message with a song</a></li>
        <li><a className="inline-flex items-center min-h-11" href="/guides/school-confessions">School confessions and privacy</a></li>
        <li><a className="inline-flex items-center min-h-11" href="/guides/how-to-send-an-anonymous-song-confession">How to send a message</a></li>
        <li><a className="inline-flex items-center min-h-11" href="/guides/how-to-choose-a-song-for-your-confession">Choosing a song</a></li>
        <li><a className="inline-flex items-center min-h-11" href="/guides/is-it-safe-to-send-an-anonymous-confession">Posting safely</a></li>
      </ul>
    </article>
  );
}
