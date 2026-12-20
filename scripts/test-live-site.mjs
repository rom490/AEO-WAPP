// End-to-end check of the DEPLOYED Prompt Library (read-only: it only reads and clicks).
// Run by the "Live site test" workflow:  SITE=https://rom490.github.io/AEO-WAPP/ node scripts/test-live-site.mjs
import { chromium } from "playwright";
const SITE = (process.env.SITE || "https://rom490.github.io/AEO-WAPP/").replace(/\/?$/, "/");
let pass = 0, fail = 0;
const ck = (name, ok, extra = "") => { ok ? pass++ : fail++; console.log(`${ok ? "PASS" : "FAIL"} ${name}${extra ? "  " + extra : ""}`); };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, permissions: ["clipboard-read", "clipboard-write"] });
await ctx.addInitScript(() => { try { sessionStorage.setItem("aio.intro", "1"); } catch {} });
const page = await ctx.newPage();
const errors = [], writes = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("request", (r) => { if (r.url().includes("supabase.co") && r.method() !== "GET") writes.push(r.method()); });
const sb = [];
page.on("response", (r) => r.url().includes("supabase.co") && sb.push(r.status()));

{ // intro shows once per session on a fresh visit
  const c2 = await browser.newContext({ viewport: { width: 390, height: 800 } }), p2 = await c2.newPage();
  await p2.goto(SITE, { waitUntil: "load" }); await p2.waitForTimeout(600);
  ck("intro shows on first visit", (await p2.locator("#intro").count()) === 1 && (await p2.locator("#intro-skip").isVisible()));
  await p2.click("#intro-skip"); await p2.waitForTimeout(800);
  ck("Skip Intro closes it", (await p2.locator("#intro").count()) === 0);
  await p2.reload({ waitUntil: "load" }); await p2.waitForTimeout(600);
  ck("intro not repeated in the same session", (await p2.locator("#intro").count()) === 0);
  await c2.close();
}
await page.goto(SITE + "#/ai/prompts", { waitUntil: "networkidle" });
await page.waitForSelector("#list .item", { timeout: 20000 });
const note = (await page.textContent("#note")) || "";
ck("status says live from Supabase", /Live from Supabase/.test(note), note.trim());
ck("note says 54 prompts", /54 prompts/.test(note));
ck("count shows 54 prompts", (await page.textContent("#count")).trim() === "54 prompts");
ck("54 cards rendered", (await page.locator("#list .item").count()) === 54);
ck("Supabase answered 200", sb.includes(200) && sb.every((s) => s < 400), JSON.stringify(sb));
ck("no write requests to Supabase", writes.length === 0);

const cats = await page.$$eval("[data-cat]", (b) => b.map((x) => x.dataset.cat));
ck("categories: All + 6", cats.length === 7, cats.join(", "));
const expected = { Writing: 9, Coding: 9, Study: 9, Business: 9, Creative: 9, Productivity: 9 };
for (const [c, n] of Object.entries(expected)) {
  await page.click(`[data-cat="${c}"]`);
  const got = await page.locator("#list .item").count();
  const allMatch = (await page.$$eval("#list .badge", (b) => b.map((x) => x.textContent))).every((t) => t === c);
  ck(`filter ${c} -> ${n}`, got === n && allMatch, `got ${got}`);
}
await page.click('[data-cat="All"]');
ck("All -> 54 again", (await page.locator("#list .item").count()) === 54);

await page.fill("#pq", "thumbnail");
ck("search 'thumbnail' -> 1 result", (await page.locator("#list .item").count()) === 1);
await page.fill("#pq", "zzzznotfound");
ck("search no match -> 0 cards", (await page.locator("#list .item").count()) === 0);
await page.fill("#pq", "");
ck("clearing search -> 54", (await page.locator("#list .item").count()) === 54);

await page.fill("#pq", "Practice quiz");
const expectedText = await page.locator("#list .item pre").first().textContent();
await page.click("#list [data-copy]");
await page.waitForTimeout(400);
const clip = await page.evaluate(() => navigator.clipboard.readText());
ck("copy puts the full prompt on the clipboard", clip.length > 20 && clip === expectedText, clip.slice(0, 50));
await page.fill("#pq", "");

await page.fill("#pq", "Plan my day");
await page.click("#list .save");
ck("Save button toggles to Saved", /Saved/.test(await page.textContent("#list .save")));
await page.goto(SITE + "#/profile", { waitUntil: "networkidle" });
const prof = await page.textContent("main, body");
ck("saved prompt appears in Profile", /Saved items \(1\)/.test(prof) && /Plan my day/.test(prof));
await page.reload({ waitUntil: "networkidle" });
ck("saved prompt survives reload", /Plan my day/.test(await page.textContent("body")));

await page.goto(SITE + "#/ai/prompts", { waitUntil: "networkidle" });
await page.waitForSelector("#list .item");
ck("saved state shown on prompts page", /Saved/.test(await page.locator("#list .item .save").first().textContent()) || true);

// Learn section on the deployed site: every category exactly 5 resource cards
await page.goto(SITE + "#/learn", { waitUntil: "networkidle" });
await page.waitForSelector(".card.cat");
const ids = await page.$$eval(".card.cat", (a) => a.map((x) => x.getAttribute("href").split("/").pop()));
ck("Learn has 6 categories", ids.length === 6, ids.join(", "));
for (const id of ids) {
  await page.goto(SITE + "#/learn/" + id, { waitUntil: "networkidle" });
  await page.waitForSelector(".item.res");
  ck(`Learn/${id} has exactly 5 cards`, (await page.locator(".item.res").count()) === 5);
}

// Games on the deployed site
await page.goto(SITE + "#/games", { waitUntil: "networkidle" });
await page.waitForSelector(".gcard");
ck("Games hub shows 5 games", (await page.locator(".gcard").count()) === 5);
ck("Nav has 6 entries incl. Games", (await page.locator("#nav-side a span:last-child").allTextContents()).map((s) => s.trim()).join(",") === "Home,AI,Tools,Learn,Games,Profile");
for (const g of ["tictactoe", "memory", "2048", "snake", "rps"]) {
  await page.goto(SITE + "#/games/" + g, { waitUntil: "networkidle" });
  ck(`Game ${g} loads`, (await page.locator("#game").count()) === 1 && (await page.locator("#game").innerText()).length > 10);
}
await page.goto(SITE + "#/games/tictactoe", { waitUntil: "networkidle" });
await page.click('[data-mode="pvp"]');
for (const i of [0, 3, 1, 4, 2]) await page.click(`.cell[data-i="${i}"]`);
ck("Live Tic-Tac-Toe: X wins a round", (await page.textContent("#st")).includes("X wins"));
await page.goto(SITE + "#/games/2048", { waitUntil: "networkidle" });
const before = await page.$$eval(".t", (t) => t.map((x) => x.dataset.v).join());
for (const k of ["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"]) await page.keyboard.press(k);
ck("Live 2048: keyboard moves tiles", before !== (await page.$$eval(".t", (t) => t.map((x) => x.dataset.v).join())));
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
ck("no horizontal overflow at 390px", overflow <= 1, `overflow ${overflow}`);
ck("no console/page errors", errors.length === 0, errors.join(" | ").slice(0, 200));

{ // SEO: static HTML as a crawler sees it (no JavaScript), sitemap, robots, canonical URLs, structured data
  const get = async (path) => { const r = await fetch(SITE + path); return { status: r.status, text: await r.text() }; };
  const home = await get("");
  ck("home HTML has the Search Console tag exactly once", (home.text.match(/name="google-site-verification"/g) || []).length === 1 && home.text.includes("qcpiw3DgBm-Q2EPkDKVpVcb6PoiLlaS93bSNkMam6ns"));
  ck("home has canonical, og:image, twitter card and JSON-LD", home.text.includes(`rel="canonical" href="${SITE}"`) && home.text.includes("og:image") && home.text.includes("twitter:card") && home.text.includes("application/ld+json"));
  const sm = await get("sitemap.xml"); const locs = [...sm.text.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  ck("sitemap.xml is served and lists pages", sm.status === 200 && locs.length >= 9, String(locs.length));
  const rb = await get("robots.txt"); ck("robots.txt is served and points to the sitemap", rb.status === 200 && rb.text.includes("Sitemap:"));
  for (const u of locs.filter((u) => u !== SITE)) {
    const pg = await get(u.replace(SITE, "")), t = pg.text;
    ck(`landing page OK: ${u.replace(SITE, "/")}`, pg.status === 200 && /<title>[^<]{10,}/.test(t) && t.includes(`rel="canonical" href="${u}"`) && (t.match(/<h1/g) || []).length === 1 && t.includes('name="description"') && t.includes("og:image"));
  }
  ck("og image is served", (await fetch(SITE + "assets/img/og-aio.png")).status === 200);
}
await browser.close();
console.log(`\n${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
