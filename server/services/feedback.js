const { createLimiter } = require("../utils/rate-limit");

function validAddress(value) {
  if (typeof value !== "string" || value.length > 254 || /[\s\x00-\x1f\x7f]/.test(value)) return false;
  const [local, domain, ...extra] = value.split("@");
  return !extra.length && local.length <= 64 && /^[\w!#$%&'*+/=?^`{|}~-]+(?:\.[\w!#$%&'*+/=?^`{|}~-]+)*$/.test(local)
    && domain?.includes(".") && domain.split(".").every(label => /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/i.test(label));
}

function escapeHtml(text) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return text.replace(/[&<>"']/g, char => entities[char]);
}

const parts = ["Sending a song", "Browsing", "Replies", "Design", "Other"];
const contentProblems = ["Inappropriate content", "A post about me"];
const problems = ["Bug", "Song not playing", ...contentProblems, "Other"];

function feedbackText({ type, rating, message = "", part, benefit = "", problem, link = "" }) {
  if (![message, benefit, link].every(value => typeof value === "string" && value.length <= 2000)) return null;
  const note = message.trim();
  if (type === "Experience") {
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return null;
    return [`Rating: ${rating}/5`, note].filter(Boolean).join("\n\n");
  }
  if (!note) return null;
  if (type === "Suggestion") {
    if (!parts.includes(part)) return null;
    return [`Area: ${part}`, note, benefit.trim() && `Benefit: ${benefit.trim()}`].filter(Boolean).join("\n\n");
  }
  if (type === "Report a problem") {
    if (!problems.includes(problem) || (contentProblems.includes(problem) && !link)) return null;
    if (link) {
      if (!/^https?:\/\/[^\s]+$/i.test(link) || !URL.canParse(link)) return null;
      const url = new URL(link);
      if (url.username || url.password) return null;
    }
    return [`Problem: ${problem}`, link && `Location: ${link}`, note].filter(Boolean).join("\n\n");
  }
  // Older open tabs may still submit the original simple feedback form.
  return type === "Bug" || type === "Other" ? note : null;
}

function mountFeedback(app, { env, getDatabase, resendFetch = fetch }) {
  const limit = createLimiter({
    env, getDatabase, scope: "feedback", windowMs: 15 * 60 * 1000, limit: 3,
    message: "Too many attempts. Please wait 15 minutes before trying again.",
  });
  app.post("/api/feedback", limit, async (req, res) => {
    const { type, email = "", website = "" } = req.body || {};
    if (website !== "") return res.json({ ok: true });
    const message = feedbackText(req.body || {});
    if (!message || (email !== "" && !validAddress(email))) {
      return res.status(400).json({ error: "Check your feedback answers and email." });
    }
    const key = env.RESEND_API_KEY?.trim();
    const to = env.FEEDBACK_TO_EMAIL?.trim();
    const unavailable = () => res.status(503).json({ error: "Feedback is temporarily unavailable." });
    if (!key || !validAddress(to)) return unavailable();
    try {
      const response = await resendFetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(10000),
        redirect: "error",
        body: JSON.stringify({
          from: "onboarding@resend.dev", to: [to],
          subject: `Say It Loud feedback — ${type}`,
          ...(email && { reply_to: email }),
          text: message.trim(),
          html: `<p>${escapeHtml(message.trim()).replace(/\r\n?|\n/g, "<br>")}</p>`,
        }),
      });
      if (!response.ok || !(await response.json()).id) return unavailable();
      return res.json({ ok: true });
    } catch {
      // Provider errors can contain submitted text or addresses.
      return unavailable();
    }
  });
}

module.exports = { mountFeedback };
