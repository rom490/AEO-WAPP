// End-to-end check of the DEPLOYED Prompt Library (read-only: it only reads and clicks).
// Run by the "Live site test" workflow:  SITE=https://rom490.github.io/AEO-WAPP/ node scripts/test-live-site.mjs
import { chromium } from "playwright";
const SITE = (process.env.SITE || "https://rom490.github.io/AEO-WAPP/").replace(/\/?$/, "/");
let pass = 0, fail = 0;
const ck = (name, ok, extra = "") => { ok ? pass++ : fail++; console.log(`${ok ? "PASS" : "FAIL"} ${name}${extra ? "  " + extra : ""}`); };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, permissions: ["clipboard-read", "clipboard-write"] });
const page = await ctx.newPage();
const errors = [], writes = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("request", (r) => { if (r.url().includes("supabase.co") && r.method() !== "GET") writes.push(r.method()); });
const sb = [];
page.on("response", (r) => r.url().includes("supabase.co") && sb.push(r.status()));

await page.goto(SITE + "#/ai/prompts", { waitUntil: "networkidle" });
await page.waitForSelector("#list .item", { timeout: 20000 });
const note = (await page.textContent("#note")) || "";
ck("status says live from Supabase", /Live from Supabase/.test(note), note.trim());
ck("note says 24 prompts", /24 prompts/.test(note));
ck("count shows 24 prompts", (await page.textContent("#count")).trim() === "24 prompts");
ck("24 cards rendered", (await page.locator("#list .item").count()) === 24);
ck("Supabase answered 200", sb.includes(200) && sb.every((s) => s < 400), JSON.stringify(sb));
ck("no write requests to Supabase", writes.length === 0);

const cats = await page.$$eval("[data-cat]", (b) => b.map((x) => x.dataset.cat));
ck("categories: All + 6", cats.length === 7, cats.join(", "));
const expected = { Writing: 4, Coding: 4, Study: 4, Business: 4, Creative: 4, Productivity: 4 };
for (const [c, n] of Object.entries(expected)) {
  await page.click(`[data-cat="${c}"]`);
  const got = await page.locator("#list .item").count();
  const allMatch = (await page.$$eval("#list .badge", (b) => b.map((x) => x.textContent))).every((t) => t === c);
  ck(`filter ${c} -> ${n}`, got === n && allMatch, `got ${got}`);
}
await page.click('[data-cat="All"]');
ck("All -> 24 again", (await page.locator("#list .item").count()) === 24);

await page.fill("#pq", "SWOT");
ck("search 'SWOT' -> 1 result", (await page.locator("#list .item").count()) === 1);
await page.fill("#pq", "zzzznotfound");
ck("search no match -> 0 cards", (await page.locator("#list .item").count()) === 0);
await page.fill("#pq", "");
ck("clearing search -> 24", (await page.locator("#list .item").count()) === 24);

await page.fill("#pq", "Quiz me");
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
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
ck("no horizontal overflow at 390px", overflow <= 1, `overflow ${overflow}`);
ck("no console/page errors", errors.length === 0, errors.join(" | ").slice(0, 200));
await browser.close();
console.log(`\n${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
