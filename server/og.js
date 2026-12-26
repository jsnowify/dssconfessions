const { UUID } = require("./features");
function mountOg(app, { readLimiter }) {
  const origin = "https://sayit-loud.vercel.app";
  app.get(
    ["/api/og/confessions/:id", "/confession/:id"],
    (req, res, next) => {
      if (!UUID.test(req.params.id))
        return res.status(400).json({ error: "Invalid ID format." });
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
