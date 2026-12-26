const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { createApp } = require("../app");

test("Say It Loud can post confessions, unrelated Vercel sites cannot", async (t) => {
  const id = "0123456789ABCDEFGHIJKL";
  const rows = [];
  const server = createApp({
    env: {
      SUPABASE_SERVICE_ROLE: "service-test-".repeat(4),
      DELETE_KEY_PEPPER: "pepper-test-".repeat(4),
    },
    database: {
      rpc: async () => ({ data: { allowed: true } }),
      from: () => ({
        async insert(values) {
          rows.push(...values);
          return { error: null };
        },
      }),
    },
    getToken: async () => "token",
    spotify: {
      get: async () => ({
        data: { id, name: "Song", artists: [{ name: "Artist" }] },
      }),
    },
  }).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const url = "http://127.0.0.1:" + server.address().port + "/api/confess";
  const site = "https://sayit-loud.vercel.app";
  for (const origin of [site, "https://unrelated.vercel.app"]) {
    const preflight = await fetch(url, {
      method: "OPTIONS",
      headers: { Origin: origin, "Access-Control-Request-Method": "POST" },
    });
    assert.equal(preflight.status, origin === site ? 204 : 403);
    assert.equal(preflight.headers.get("access-control-allow-origin"), origin === site ? site : null);
    const response = await fetch(url, {
      method: "POST",
      headers: { Origin: origin, "Content-Type": "application/json" },
      body: JSON.stringify({ to: "Friend", content: "Thanks for everything", song: { id } }),
    });
    assert.equal(response.status, origin === site ? 200 : 403);
    if (origin === site) assert.equal((await response.json()).status, "success");
  }
  assert.equal(rows.length, 1);
});
