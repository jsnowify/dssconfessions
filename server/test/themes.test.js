const { test } = require("node:test");
const assert = require("node:assert/strict");
const { existsSync } = require("node:fs");
const { join } = require("node:path");
const { pathToFileURL } = require("node:url");
const { THEMES, THEME_COLORS, parseTheme } = require("../config/themes");
const { readVisibleConfessions } = require("../utils/visible-confessions");
const { startFixture } = require("../../scripts/performance/fixture.cjs");

const root = join(__dirname, "../..");
const load = file => import(pathToFileURL(join(root, "client/src/theme", file)).href);

test("server and client offer the same themes, each with its artwork", async () => {
  const client = await load("themes.js");
  assert.deepEqual(Object.keys(client.THEMES).sort(), [...THEMES].sort());
  assert.deepEqual(Object.keys(client.COLORS).sort(), [...THEME_COLORS].sort());
  const art = join(root, "client/public/themes");
  for (const id of THEMES) {
    assert.ok(existsSync(join(art, "thumbs", `${id}.svg`)), id);
    for (const folder of id === "default" ? THEME_COLORS.map(color => `default-${color}`) : [id])
      for (const file of ["d-ground.webp", "m-ground.webp", "story.webp", "post.webp"])
        assert.ok(existsSync(join(art, folder, file)), `${folder}/${file}`);
  }
});

test("a confession without a known theme keeps the original design", async () => {
  const { themeOf } = await load("themes.js");
  for (const data of [{}, { theme: null }, { theme: null, theme_color: "pink" }, { theme: "removed" }, { theme: "constructor" }])
    assert.equal(themeOf(data), null, JSON.stringify(data));
  assert.equal(themeOf({ theme: "love" }).id, "love");
});

test("theme choices are validated", () => {
  assert.deepEqual(parseTheme({}), { columns: {} });
  assert.deepEqual(parseTheme({ theme: "eid", themeColor: "pink" }), { columns: { theme: "eid" } });
  assert.deepEqual(parseTheme({ theme: "default" }), { columns: { theme: "default", theme_color: "pink" } });
  for (const bad of [{ theme: "x" }, { theme: ["love"] }, { theme: {} }, { theme: "" }, { theme: "default", themeColor: "red" }])
    assert.ok(parseTheme(bad).error, JSON.stringify(bad));
});

test("card outlines are safe SVG at every size", async () => {
  const { cardFrame } = await load("frames.js");
  for (const theme of THEMES) for (const [w, h] of [[250, 230], [648, 330], [340, 47000]]) {
    const svg = cardFrame({ theme, color: "pink", w, h, scale: 1 }).map(decodeURIComponent).join("");
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/, `${theme} ${w}x${h}`);
  }
});

test("reads survive a database without theme columns", async () => {
  const result = await readVisibleConfessions(() => { throw new Error("unused"); }, async (visible, options) =>
    options.withTheme ? { error: { code: "42703", message: "column confessions.theme does not exist" } } : { data: [{ id: "a" }] });
  assert.deepEqual(result.data, [{ id: "a", theme: null, theme_color: null }]);
});

test("the feed returns a stored theme and leaves older rows alone", async (t) => {
  const fixture = await startFixture();
  t.after(() => fixture.close());
  await fixture.db.query("update public.confessions set theme='halloween' where id=$1", [fixture.id]);
  const rows = await (await fetch(`${fixture.origin}/api/confessions`)).json();
  assert.equal(rows.find(row => row.id === fixture.id).theme, "halloween");
  assert.ok(rows.filter(row => row.id !== fixture.id).every(row => row.theme === null && row.theme_color === null));
});

test("posting saves the chosen theme and rejects unknown ones", async (t) => {
  const fixture = await startFixture();
  t.after(() => fixture.close());
  const post = body => fetch(`${fixture.origin}/api/confess`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ to: "Sample", content: "A fictional themed message", song: { id: fixture.track.id }, ...body }),
  });
  assert.equal((await post({ theme: "nope" })).status, 400);
  const saved = await post({ theme: "default", themeColor: "mint" });
  assert.ok(saved.ok, await saved.clone().text());
  const { rows } = await fixture.db.query("select theme,theme_color from public.confessions where content='A fictional themed message'");
  assert.deepEqual(rows, [{ theme: "default", theme_color: "mint" }]);
});
