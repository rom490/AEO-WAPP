// Checks every external link in data/learn.json and data/creative.json.
// Run locally:  node scripts/check-links.mjs   (Node 18+)
import { readFileSync } from "node:fs";
const files = ["data/learn.json", "data/creative.json"];
const urls = files.flatMap((f) => JSON.parse(readFileSync(f, "utf8")).categories.flatMap((c) => c.items.flatMap((i) => [{ title: i.title, url: i.url }, ...(i.links || []).filter((l) => l.url !== i.url).map((l) => ({ title: i.title + " / " + l.label, url: l.url }))])));
const UA = "Mozilla/5.0 (compatible; AIO-link-check/1.0; +https://github.com/rom490/AEO-WAPP)";
async function check({ url }) {
  for (const method of ["HEAD", "GET"]) {
    try {
      const r = await fetch(url, { method, redirect: "follow", headers: { "user-agent": UA }, signal: AbortSignal.timeout(20000) });
      if (r.status === 405 || r.status === 501) continue;
      return { status: r.status, final: r.url };
    } catch (e) { if (method === "GET") return { error: String(e.cause?.code || e.message) }; }
  }
  return { error: "no response" };
}
const out = [];
for (let i = 0; i < urls.length; i += 6) out.push(...(await Promise.all(urls.slice(i, i + 6).map(async (u) => ({ ...u, ...(await check(u)) })))));
let hard = 0;
for (const r of out) {
  const kind = r.error ? "FAIL" : r.status >= 200 && r.status < 400 ? "OK" : [401, 403, 429, 999].includes(r.status) ? "BLOCKED(bot protection, likely fine)" : "FAIL";
  if (kind === "FAIL") hard++;
  const moved = r.final && new URL(r.final).hostname.replace(/^www\./, "") !== new URL(r.url).hostname.replace(/^www\./, "") ? ` -> ${r.final}` : "";
  console.log(`${kind.padEnd(8)} ${String(r.status ?? r.error).padEnd(5)} ${r.title} | ${r.url}${moved}`);
}
console.log(`\n${out.length} links, ${hard} failing`);
process.exit(hard ? 1 : 0);
