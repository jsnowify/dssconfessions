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

function mountFeedback(app, { env, getDatabase, resendFetch = fetch }) {
  const limit = createLimiter({
    env, getDatabase, scope: "feedback", windowMs: 15 * 60 * 1000, limit: 3,
    message: "Too many attempts. Please wait 15 minutes before trying again.",
  });
  app.post("/api/feedback", limit, async (req, res) => {
    const { type, message, email = "", website = "" } = req.body || {};
    if (website !== "") return res.json({ ok: true });
    if (!["Bug", "Suggestion", "Other"].includes(type) ||
        typeof message !== "string" || !message.trim() || message.length > 2000 ||
        (email !== "" && !validAddress(email))) {
      return res.status(400).json({ error: "Check your feedback type, message and email." });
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
