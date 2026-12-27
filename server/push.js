const { createECDH } = require("node:crypto");
const { createLimiter } = require("./utils/rate-limit");
const { encrypt, vapidHeader } = require("./utils/web-push");

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SUBJECT = "https://sayit-loud.vercel.app";

// The server calls these addresses, so accept only real browser push services.
function isPushEndpoint(value) {
  if (typeof value !== "string" || value.length > 1000) return false;
  try {
    const { protocol, hostname, port, username, password } = new URL(value);
    return protocol === "https:" && !port && !username && !password &&
      (hostname === "fcm.googleapis.com" ||
        /(^|\.)push\.services\.mozilla\.com$/.test(hostname) ||
        /(^|\.)push\.apple\.com$/.test(hostname) ||
        /(^|\.)notify\.windows\.com$/.test(hostname));
  } catch {
    return false;
  }
}

function isBrowserKey(value) {
  if (typeof value !== "string" || !/^[\w-]{87}=?$/.test(value)) return false;
  try {
    const probe = createECDH("prime256v1");
    probe.generateKeys();
    probe.computeSecret(Buffer.from(value, "base64url"));
    return true;
  } catch {
    return false;
  }
}

function createPush({ env, getDatabase, background = () => {}, send = fetch }) {
  const keys = {
    publicKey: env.VITE_VAPID_PUBLIC_KEY,
    privateKey: env.VAPID_PRIVATE_KEY,
    subject: SUBJECT,
  };
  const enabled =
    /^[\w-]{87}$/.test(keys.publicKey || "") && /^[\w-]{43}$/.test(keys.privateKey || "");

  async function deliver(message, confessionId) {
    const { data, error } = await getDatabase().rpc("push_recipients", {
      p_confession_id: confessionId,
    });
    if (error) throw error;
    const queue = [...(data || [])];
    const gone = [];
    const worker = async () => {
      for (let item = queue.pop(); item; item = queue.pop()) {
        try {
          const response = await send(item.endpoint, {
            method: "POST",
            redirect: "error",
            signal: AbortSignal.timeout(5000),
            headers: {
              Authorization: vapidHeader(item.endpoint, keys),
              "Content-Encoding": "aes128gcm",
              "Content-Type": "application/octet-stream",
              TTL: "86400",
              Urgency: "normal",
            },
            body: encrypt(JSON.stringify(message), item),
          });
          // The browser turned notifications off or was removed.
          if (response.status === 404 || response.status === 410) gone.push(item.endpoint);
        } catch {
          /* One unreachable browser must not stop the others. */
        }
      }
    };
    await Promise.all(Array.from({ length: 40 }, worker));
    if (gone.length) await getDatabase().rpc("remove_push", { p_endpoints: gone });
  }

  // Runs after the response. A failure here never affects the post or reply.
  const notify = (type, id) => {
    if (!enabled || !id) return;
    background(
      deliver({ type, url: `/confession/${id}` }, type === "reply" ? id : null).catch(() => {
        console.error("Push delivery unavailable");
      }),
    );
  };

  const mount = (app) => {
    const limiter = createLimiter({
      env, getDatabase, scope: "push", windowMs: 3600000, limit: 60,
      message: "Too many changes. Please try again later.",
    });
    app.post("/api/push", limiter, async (req, res) => {
      if (!enabled) return res.status(503).json({ error: "Notifications are unavailable." });
      const { subscription, newPosts, confessionId, watch } = req.body || {};
      const { p256dh, auth } = subscription?.keys || {};
      const watching = watch !== undefined;
      if (
        !isPushEndpoint(subscription?.endpoint) || !isBrowserKey(p256dh) ||
        typeof auth !== "string" || !/^[\w-]{22}(==)?$/.test(auth) ||
        (newPosts === undefined && !watching) ||
        (newPosts !== undefined && typeof newPosts !== "boolean") ||
        (watching && (typeof watch !== "boolean" || !UUID.test(confessionId)))
      )
        return res.status(400).json({ error: "Invalid notification settings." });
      try {
        const { data, error } = await getDatabase().rpc("save_push", {
          p_endpoint: subscription.endpoint,
          p_browser_key: p256dh,
          p_auth: auth,
          p_new_posts: newPosts ?? null,
          p_confession_id: watching ? confessionId.toLowerCase() : null,
          p_watch: watching ? watch : null,
        });
        if (error) throw error;
        if (data?.status === "not_found")
          return res.status(404).json({ error: "Confession not found." });
        if (data?.status !== "ok") throw new Error("Invalid push response");
        return res.json({ status: "success", active: data.active });
      } catch {
        console.error("Push settings unavailable");
        return res.status(503).json({ error: "Notifications are unavailable. Please try again shortly." });
      }
    });
  };
  return { mount, notify };
}

module.exports = { createPush, isPushEndpoint };
