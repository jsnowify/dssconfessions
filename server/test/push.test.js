const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createDecipheriv, createECDH, createPublicKey, hkdfSync, randomBytes, verify } = require("node:crypto");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { once } = require("node:events");
const { PGlite } = require("@electric-sql/pglite");
const { pg_trgm } = require("@electric-sql/pglite/contrib/pg_trgm");
const { createApp } = require("../app");
const { encrypt } = require("../utils/web-push");
const { isPushEndpoint } = require("../push");
const { adapter } = require("../test-support/database.cjs");

const b = (value) => Buffer.from(value, "base64url");
const TRACK = "a".repeat(22);
const newKeys = () => {
  const pair = createECDH("prime256v1");
  do pair.generateKeys(); while (pair.getPrivateKey().length !== 32);
  return pair;
};

test("encryption matches the RFC 8291 example", () => {
  const out = encrypt("When I grow up, I want to be a watermelon", {
    p256dh: "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4",
    auth: "BTBZMqHH6r4Tts7J_aSIgg",
  }, { salt: b("DGv6ra1nlYgDCS1FRnbzlw"), privateKey: b("yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw") });
  assert.equal(out.toString("base64url"),
    "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN");
});

test("only real push services are accepted as addresses", () => {
  for (const url of ["https://fcm.googleapis.com/fcm/send/x", "https://web.push.apple.com/x",
    "https://updates.push.services.mozilla.com/wpush/v2/x", "https://db5.notify.windows.com/w/?token=x"])
    assert.equal(isPushEndpoint(url), true, url);
  for (const url of ["http://fcm.googleapis.com/x", "https://localhost/x", "https://169.254.169.254/x",
    "https://evilpush.apple.com.example/x", "https://fcm.googleapis.com.evil.test/x", "https://fcm.googleapis.com:8443/x",
    "https://user@fcm.googleapis.com/x", "nope", null])
    assert.equal(isPushEndpoint(url), false, String(url));
});

test("opt-in notifications against the real schema", async (t) => {
  const db = new PGlite({ extensions: { pg_trgm } });
  t.after(() => db.close());
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create table public.confessions (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), recipient_to text not null, sender_from text default 'Anonymous', content text not null, song_name text, artist_name text, album_art text, spotify_url text);`);
  for (const file of ["20261018110837_schema_catch_up", "20261018140000_replies_tracklist_cap", "20261019043834_replies_500",
    "20261227100000_push_notifications", "20261227100000_push_notifications"])
    await db.exec(readFileSync(join(__dirname, `../../supabase/migrations/${file}.sql`), "utf8"));
  await db.exec("set role service_role");

  const site = newKeys(), tasks = [], sent = [];
  let status = 201;
  const env = {
    SUPABASE_SERVICE_ROLE: "x".repeat(40), DELETE_KEY_PEPPER: "p".repeat(40),
    SPOTIFY_CLIENT_ID: "test", SPOTIFY_CLIENT_SECRET: "test",
    VITE_VAPID_PUBLIC_KEY: site.getPublicKey("base64url"), VAPID_PRIVATE_KEY: site.getPrivateKey("base64url"),
  };
  const serve = async (environment) => {
    const server = createApp({
      env: environment, database: adapter(db, []), background: (task) => tasks.push(task),
      getToken: async () => "token",
      spotify: { get: async () => ({ data: { id: TRACK, name: "Song", artists: [{ name: "Artist" }], album: { images: [{ url: "https://i.scdn.co/image/x" }] }, external_urls: { spotify: `https://open.spotify.com/track/${TRACK}` } } }) },
      pushSend: async (url, init) => { sent.push({ url, ...init }); return { status }; },
    }).listen(0, "127.0.0.1");
    await once(server, "listening");
    t.after(() => new Promise((resolve) => server.close(resolve)));
    return async (path, body) => {
      const res = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      await Promise.all(tasks.splice(0));
      return { status: res.status, body: await res.json() };
    };
  };
  const call = await serve(env);
  const browser = (name) => {
    const pair = newKeys(), auth = randomBytes(16);
    return { pair, auth, subscription: { endpoint: `https://fcm.googleapis.com/fcm/send/${name}`,
      keys: { p256dh: pair.getPublicKey("base64url"), auth: auth.toString("base64url") } } };
  };
  const open = ({ pair, auth }, body) => {
    const key = (salt, ikm, info, n) => Buffer.from(hkdfSync("sha256", ikm, salt, info, n));
    const salt = body.subarray(0, 16), sender = body.subarray(21, 86);
    const ikm = key(auth, pair.computeSecret(sender), Buffer.concat([Buffer.from("WebPush: info\0"), pair.getPublicKey(), sender]), 32);
    const d = createDecipheriv("aes-128-gcm", key(salt, ikm, "Content-Encoding: aes128gcm\0", 16), key(salt, ikm, "Content-Encoding: nonce\0", 12));
    d.setAuthTag(body.subarray(-16));
    return JSON.parse(Buffer.concat([d.update(body.subarray(86, -16)), d.final()]).subarray(0, -1));
  };
  const post = () => call("/api/confess", { to: "Private Name", content: "Private words", song: { id: TRACK } });
  const count = async () => (await db.query("select count(*)::int n from public.push_subscriptions")).rows[0].n;
  const fan = browser("fan"), author = browser("author");

  const first = await post();
  assert.equal(first.status, 200);
  assert.match(first.body.id, /^[0-9a-f-]{36}$/);
  assert.equal(sent.length, 0, "nobody opted in yet");

  assert.deepEqual((await call("/api/push", { subscription: fan.subscription, newPosts: true })).body, { status: "success", active: true });
  assert.equal((await call("/api/push", { subscription: author.subscription, confessionId: first.body.id, watch: true })).status, 200);
  assert.equal((await call("/api/push", { subscription: author.subscription, confessionId: "00000000-0000-4000-8000-000000000000", watch: true })).status, 404);

  const second = await post();
  assert.deepEqual(sent.map((s) => s.url), [fan.subscription.endpoint]);
  assert.deepEqual(open(fan, sent[0].body), { type: "post", url: `/confession/${second.body.id}` });
  const [, token] = sent[0].headers.Authorization.match(/^vapid t=([^,]+), k=/);
  const [head, claims, signature] = token.split(".");
  const point = site.getPublicKey();
  const publicKey = createPublicKey({ format: "jwk", key: { kty: "EC", crv: "P-256",
    x: point.subarray(1, 33).toString("base64url"), y: point.subarray(33).toString("base64url") } });
  assert.ok(verify("sha256", Buffer.from(`${head}.${claims}`), { key: publicKey, dsaEncoding: "ieee-p1363" }, b(signature)));
  assert.equal(JSON.parse(b(claims)).aud, "https://fcm.googleapis.com");

  sent.length = 0;
  assert.equal((await call(`/api/confessions/${first.body.id}/replies`, { song: { id: TRACK }, note: "Secret note" })).status, 201);
  assert.deepEqual(sent.map((s) => s.url), [author.subscription.endpoint]);
  assert.deepEqual(open(author, sent[0].body), { type: "reply", url: `/confession/${first.body.id}` });

  // Turning off the last choice forgets the browser.
  assert.deepEqual((await call("/api/push", { subscription: author.subscription, confessionId: first.body.id, watch: false })).body, { status: "success", active: false });
  assert.equal(await count(), 1);
  // So does a browser that no longer exists.
  status = 410;
  await post();
  assert.equal(await count(), 0);

  for (const body of [{}, { subscription: fan.subscription }, { subscription: { ...fan.subscription, endpoint: "https://localhost/x" }, newPosts: true },
    { subscription: { ...fan.subscription, keys: { p256dh: "A".repeat(87), auth: fan.subscription.keys.auth } }, newPosts: true },
    { subscription: fan.subscription, watch: true, confessionId: "x" }])
    assert.equal((await call("/api/push", body)).status, 400);

  // Without keys the site works exactly as before.
  const off = await serve({ ...env, VITE_VAPID_PUBLIC_KEY: "", VAPID_PRIVATE_KEY: "" });
  sent.length = 0;
  assert.equal((await off("/api/confess", { to: "A", content: "B", song: { id: TRACK } })).status, 200);
  assert.equal((await off("/api/push", { subscription: fan.subscription, newPosts: true })).status, 503);
  assert.equal(sent.length, 0);

  await db.exec("reset role; set role anon");
  await assert.rejects(db.query("select * from public.push_subscriptions"), /permission denied/);
  await assert.rejects(db.query("select public.push_recipients()"), /permission denied/);
});
