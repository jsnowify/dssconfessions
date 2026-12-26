import { useEffect, useRef, useState } from "react";
import { api } from "../hooks";
import Doodle from "../components/ui/Doodle";
import PageLink from "../components/ui/PageLink";
import "./feedback.css";

const choices = [
  ["Experience", "Rate your time on Say It Loud.", "star", "butter"],
  ["Suggestion", "Share an idea for the site.", "note", "mint"],
  ["Report a problem", "Tell us what went wrong.", "shield", "peach"],
];
const parts = ["Sending a song", "Browsing", "Replies", "Design", "Other"];
const problems = ["Bug", "Song not playing", "Inappropriate content", "A post about me", "Other"];

const emptyMessage = "Please write a few words before submitting.";
const prompts = {
  rating: "Choose a star rating.",
  part: "Choose the part of the site you mean.",
  problem: "Choose what happened.",
  message: emptyMessage,
  link: "Enter a full page or post link starting with https:// or http://.",
  email: "Enter an email address or leave this blank.",
};

function FieldError({ name, error }) {
  return error && <span role="alert" id={"error-" + name} className="feedback-error text-body-sm">{error}</span>;
}

function Rating({ value, onChange, error }) {
  return (
    <fieldset className="min-w-0">
      <legend className="font-bold">How was your experience?</legend>
      <div className="feedback-stars">
        {[1, 2, 3, 4, 5].map(n => (
          <label key={n} className="feedback-star">
            <input className="sr-only" type="radio" name="rating" required value={n}
              aria-invalid={!!error} aria-describedby={error ? "error-rating" : "rating-hint"}
              checked={value === n} onChange={() => onChange(n)}
              aria-label={n === 1 ? "1 star" : n + " stars"} />
            <Doodle className={n <= value ? "filled" : ""} />
          </label>
        ))}
      </div>
      <FieldError name="rating" error={error} />
      <p id="rating-hint" className="text-meta text-(--ink-soft) mt-2">{value ? value + " out of 5" : "Choose 1 to 5 stars (required)"}</p>
    </fieldset>
  );
}

function Question({ label, options, optional, error, ...props }) {
  const control = {
    ...props, id: "feedback-" + props.name, "aria-invalid": !!error,
    "aria-describedby": error ? "error-" + props.name : undefined,
  };
  return (
    <div className="grid gap-2 min-w-0">
      <label htmlFor={control.id} className="font-bold">{label}{optional && <span className="font-normal text-body-sm text-(--ink-soft)"> (optional)</span>}</label>
      {options ? (
        <select className="input w-full text-input" required {...control}>
          <option value="" disabled>Choose one</option>
          {options.map(option => <option key={option}>{option}</option>)}
        </select>
      ) : props.type ? (
        <input className="input w-full text-input" required={!optional} {...control} />
      ) : (
        <textarea className="textarea w-full text-input resize-y" rows={4} required={!optional} maxLength={2000} {...control} />
      )}
      <FieldError name={props.name} error={error} />
      {!options && !props.type && <span aria-hidden="true" className="text-meta text-right text-(--ink-soft) tabular-nums">{props.value.length} / 2000</span>}
    </div>
  );
}

export default function FeedbackView({ setView }) {
  const [type, setType] = useState("");
  const [lastChoice, setLastChoice] = useState("");
  const [invalid, setInvalid] = useState({});
  const choice = choices.find(([name]) => name === type);
  const [drafts, setDrafts] = useState({});
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const title = useRef(null);
  const draft = drafts[type] || {};
  const contentReport = ["Inappropriate content", "A post about me"].includes(draft.problem);
  const change = (key, value) => {
    setInvalid(prev => ({ ...prev, [key]: "", ...(key === "problem" && { link: "" }) }));
    setDrafts(prev => ({ ...prev, [type]: { ...prev[type], [key]: value } }));
    setError("");
  };
  const field = name => ({
    error: name === "message" && error === emptyMessage ? error : invalid[name],
    name, value: draft[name] || "", onChange: event => change(name, event.target.value),
  });

  useEffect(() => {
    if (lastChoice) {
      title.current.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [type, sent, lastChoice]);

  function showInvalid(event) {
    event.preventDefault();
    const { name, form } = event.target;
    setInvalid(prev => ({ ...prev, [name]: prompts[name] || "Check this answer." }));
    if (form.querySelector("input:invalid, select:invalid, textarea:invalid") === event.target) {
      event.target.focus();
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    if (type !== "Experience" && !draft.message?.trim()) {
      setError(emptyMessage);
      event.currentTarget.elements.message.focus();
      return;
    }
    setSending(true);
    setError("");
    try {
      const website = event.currentTarget.elements.website.value;
      const { data } = await api.post("/api/feedback", {
        ...draft, type, website, email: draft.email?.trim() || "",
      });
      if (!data?.ok) throw new Error();
      setDrafts({});
      setSent(true);
    } catch (err) {
      const status = err.response?.status;
      setError(status === 429 ? "Please wait 15 minutes before trying again."
        : status === 400 ? "Check your answers and any link or email address, then try again."
        : "We couldn’t confirm delivery. Your answers are still here. Please try again later.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="feedback-page" data-nosnippet="">
      <header className="feedback-heading">
        {choice && !sent && <span className="feedback-disc" style={{ "--disc": "var(--" + choice[3] + ")" }}><Doodle kind={choice[2]} /></span>}
        <div>
          <h1 ref={title} tabIndex={-1} className="text-h1 font-script font-bold">
            {sent ? "Thanks for speaking up!" : type || "What would you like to share?"}
          </h1>
          {!sent && <p className="text-body-sm text-(--ink-soft) mt-2">{choice ? choice[1] : "Choose a card to send a note to our team."}</p>}
        </div>
      </header>
      {sent ? (
        <div className="feedback-panel">
          <p role="status">Your feedback was sent to the Say It Loud team. If you included your email, we can reply there.</p>
          <PageLink href="/" view="home" setView={setView} className="btn btn-primary px-6 text-button font-bold mt-5">Back to Home</PageLink>
        </div>
      ) : !type ? (
        <div className="grid gap-4 auto-rows-fr">
          {choices.map(([name, hint, icon, color]) => (
            <button key={name} type="button" className="feedback-choice" aria-pressed={lastChoice === name}
              style={{ "--disc": "var(--" + color + ")" }}
              onClick={() => { setLastChoice(name); setType(name); }}>
              <span className="feedback-disc"><Doodle kind={icon} /></span>
              <span><span className="block text-body-lg font-bold">{name}</span>
                <span className="text-body-sm text-(--ink-soft)">{hint}</span></span>
            </button>
          ))}
        </div>
      ) : (
        <form className="feedback-panel" onSubmit={submit} onInvalid={showInvalid} autoComplete="off">
          <fieldset disabled={sending} className="grid gap-6 min-w-0">
            {type === "Experience" ? <>
              <Rating value={draft.rating} error={invalid.rating} onChange={n => change("rating", n)} />
              <Question label="What did you like, or what could be better?" optional {...field("message")} />
            </> : type === "Suggestion" ? <>
              <Question label="Which part is this about?" options={parts} {...field("part")} />
              <Question label="What would you like to see?" {...field("message")} />
              <Question label="How would it help you?" optional {...field("benefit")} />
            </> : <>
              <Question label="What happened?" options={problems} {...field("problem")} />
              <Question label="Where did it happen?" type="url" pattern="https?://.+" maxLength={2000}
                placeholder="https://… (page or post link)" optional={!contentReport} {...field("link")} />
              {contentReport && <p className="text-body-sm rounded-(--radius-sm) p-3 bg-(--butter) -mt-4">
                For moderator action, open the post and tap <strong>Report</strong>. This form emails our team.
              </p>}
              <Question label="Describe the problem" {...field("message")} />
            </>}
            <Question label="Email" type="email" optional maxLength={254} {...field("email")} />
            <label hidden aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
            <p className="text-body-sm text-(--ink-soft) -mt-4">Add your address for a reply. Never share your Delete Key.</p>
            {error && error !== emptyMessage && <p role="alert" className="feedback-error">{error}</p>}
            <div className="feedback-actions">
              <button type="button" className="btn px-5 font-bold text-button" onClick={() => { setError(""); setInvalid({}); setType(""); }}>Back</button>
              <button type="submit" className="btn btn-primary px-6 font-bold text-button">{sending ? "Sending…" : "Submit"}</button>
            </div>
          </fieldset>
        </form>
      )}
    </section>
  );
}
