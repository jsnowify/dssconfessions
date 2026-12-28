const { UUID } = require("./features");
const NOT_FOUND = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | Say It Loud</title><meta name="robots" content="noindex,nofollow"><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:16px;padding:24px;text-align:center;font:18px/1.5 system-ui,sans-serif;color:#1f2a44;background:#f6f9ff}a{display:inline-block;margin:6px;padding:12px 24px;border:2px solid #1f2a44;border-radius:99px;background:#fff;color:inherit;font-weight:700;text-decoration:none;box-shadow:4px 4px 0 #1f2a44}</style></head><body><h1>This confession isn’t here</h1><p>The link may be mistyped or cut short.</p><p><a href="/">Go to Home</a><a href="/browse">Browse Stories</a></p></body></html>`;
function mountOg(app, { readLimiter }) {
  const origin = "https://sayit-loud.vercel.app";
  app.get(
    ["/api/og/confessions/:id", "/confession/:id"],
    (req, res, next) => {
      if (!UUID.test(req.params.id)) {
        if (req.path.startsWith("/api/")) return res.status(400).json({ error: "Invalid ID format." });
        return res.status(404).set("X-Robots-Tag", "noindex, nofollow").type("html").send(NOT_FOUND);
      }
      next();
    },
    readLimiter,
    (req, res) => {
      const id = req.params.id;
      const title = "Say It Loud";
      const description = "Some things are easier to say with a song.";
      const link = `${origin}/confession/${id}`;
      const redirect = `${link}?_spa=1`;
      // Ephemeral crawler detection only; no user agent is stored or logged.
      const crawler =
        /bot|crawler|spider|facebookexternalhit|whatsapp|slack|preview/i.test(
          req.get("user-agent") || "",
        );
      const refresh = crawler
        ? ""
        : `<meta http-equiv="refresh" content="0;url=${redirect}">`;
      res.set("X-Robots-Tag", "noindex, nofollow");
      res.vary("User-Agent");
      res.set(
        "Content-Security-Policy",
        "default-src 'none'; base-uri 'none'; frame-ancestors 'none'",
      );
      return res
        .type("html")
        .send(
          `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="robots" content="noindex,nofollow"><meta property="og:site_name" content="Say It Loud"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:type" content="website"><meta property="og:url" content="${link}"><meta property="og:image" content="${origin}/og-default.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${origin}/og-default.png">${refresh}</head><body><a href="${redirect}">Open Say It Loud</a></body></html>`,
        );
    },
  );
}
module.exports = { mountOg };
