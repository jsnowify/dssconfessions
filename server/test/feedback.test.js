const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const { createApp } = require("../app");

test("feedback validates, limits and delivers only to the configured Resend inbox", async t => {
  const env = {
    RESEND_API_KEY: "test-only", FEEDBACK_TO_EMAIL: "team@example.com",
    RATE_LIMIT_STORE: "supabase", SUPABASE_SERVICE_ROLE: "test-secret",
  };
  const calls = [];
  let allowed = true;
  let result = () => Response.json({ id: "mock" });
  const database = {
    async rpc(name, args) {
      assert.equal(name, "consume_api_rate_limit");
      assert.deepEqual(Object.keys(args).sort(), ["p_key", "p_limit", "p_window_seconds"]);
      assert.match(args.p_key, /^[a-f0-9]{64}$/);
      assert.equal(args.p_limit, 3);
      assert.equal(args.p_window_seconds, 900);
      return { data: { allowed, retry_after: 30 } };
    },
  };
  const server = createApp({ env, database, resendFetch: async (url, options) => {
    calls.push({ url, ...options, body: JSON.parse(options.body) });
    return result();
  } }).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise(resolve => server.close(resolve)));
  const send = fields => fetch(`http://127.0.0.1:${server.address().port}/api/feedback`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "Bug", message: "Fixture", ...fields }),
  });
  for (const invalid of [{ type: "Spam" }, { message: " " }, { message: 1 }, { message: "x".repeat(2001) },
    { email: "bad" }, { email: ["a@example.org"] }, { email: "a@b.com\r\nBcc: other@example.com" }]) {
    assert.equal((await send(invalid)).status, 400);
  }
  assert.equal((await send({ website: "spam" })).status, 200);
  allowed = false;
  assert.equal((await send({})).status, 429);
  allowed = true;
  env.RESEND_API_KEY = "";
  assert.equal((await send({})).status, 503);
  env.RESEND_API_KEY = "test-only";
  assert.equal(calls.length, 0);
  const message = "<img> & \"'\nFixture";
  assert.deepEqual(await (await send({ message, email: "reader+1@example.org", to: "bad@example.org" })).json(), { ok: true });
  assert.equal(calls[0].url, "https://api.resend.com/emails");
  assert.equal(calls[0].method, "POST");
  assert.equal(calls[0].headers.Authorization, "Bearer test-only");
  assert.deepEqual(calls[0].body, {
    from: "onboarding@resend.dev", to: ["team@example.com"], reply_to: "reader+1@example.org",
    subject: "Say It Loud feedback — Bug", text: message,
    html: "<p>&lt;img&gt; &amp; &quot;&#39;<br>Fixture</p>",
  });
  assert.equal((await send({ type: "Suggestion", message: "x".repeat(2000) })).status, 200);
  assert.ok(!("reply_to" in calls[1].body));
  for (const fail of [() => new Response("private", { status: 403 }), () => { throw Error("private"); }]) {
    result = fail;
    const response = await send({ type: "Other" });
    assert.equal(response.status, 503);
    assert.doesNotMatch(await response.text(), /private|Fixture/);
  }
});
