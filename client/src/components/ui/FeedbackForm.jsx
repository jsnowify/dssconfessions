import { useState } from "react";
import { api } from "../../hooks";

export default function FeedbackForm() {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (sending || !message.trim()) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setSending(true);
    setError("");
    try {
      const { data } = await api.post("/api/feedback", { ...fields, email: fields.email.trim() });
      if (!data?.ok) throw new Error();
      setMessage("");
      setSent(true);
    } catch (err) {
      const status = err.response?.status;
      setError(status === 429 ? "Please wait 15 minutes before trying again."
        : status === 400 ? "Check the email address or leave it blank, then try again."
        : "We couldn’t confirm delivery. Your draft is still here. Please try again later.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mt-4 max-w-sm rounded-(--radius) border-2 border-(--ink) bg-(--sleeve) p-4 shadow-(--shadow) text-(--ink) text-body-sm">
      {sent ? <>
        <p role="status" className="font-bold">Thanks! Your feedback was sent.</p>
        <button type="button" className="min-h-11 underline" onClick={() => setSent(false)}>Send another</button>
      </> : (
        <form onSubmit={submit} aria-label="Send feedback" autoComplete="off">
          <fieldset disabled={sending} className="grid gap-3 min-w-0">
            <legend className="font-script text-h2 font-bold mb-2">A note for the team</legend>
            <label className="grid gap-1">Type
              <select className="input text-input w-full" name="type" defaultValue="Suggestion">
                <option>Bug</option><option>Suggestion</option><option>Other</option>
              </select>
            </label>
            <label className="grid gap-1">
              <span className="flex justify-between">Message <span aria-hidden="true" className="text-meta">{message.length}/2000</span></span>
              <textarea name="message" className="textarea text-input w-full resize-y" rows={4}
                required maxLength={2000} value={message} onChange={e => setMessage(e.target.value)}
                placeholder="What could we improve?" />
            </label>
            <label className="grid gap-1">Email (optional)
              <input className="input text-input w-full" type="email" name="email" maxLength={254} />
            </label>
            <label hidden aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
            <p className="text-meta">Sent by email to our team. Add your address if you’d like a reply.</p>
            {error && <p role="alert" className="font-bold">{error}</p>}
            <button className="btn btn-primary text-button-sm font-bold" disabled={sending || !message.trim()}>
              {sending ? "Sending…" : "Send note"}
            </button>
          </fieldset>
        </form>
      )}
    </div>
  );
}
