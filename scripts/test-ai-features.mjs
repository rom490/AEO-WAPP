// Real-network check that cannot run in a sandbox: background removal with the real model.
// Run by the "AI features test" workflow against a local copy of the site.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
const root = process.cwd(), types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const srv = createServer(async (q, r) => { try { const f = join(root, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html")); r.writeHead(200, { "content-type": types[extname(f)] || "application/octet-stream" }); r.end(await readFile(f)); } catch { r.writeHead(404); r.end("no"); } }).listen(8777);
const SITE = "http://localhost:8777/index.html";
let pass = 0, fail = 0; const ck = (n, ok, x = "") => { ok ? pass++ : fail++; console.log(`${ok ? "PASS" : "FAIL"} ${n}${x ? "  " + x : ""}`); };
const skip = () => { try { sessionStorage.setItem("aio.intro", "1"); } catch {} };

/* ---- 1. background remover, real model ---- */
{
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 900 } }); await c.addInitScript(skip);
  const p = await c.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(SITE + "#/tools/bg-remover"); await p.setInputFiles("#bg-file", "assets/img/om.jpg");
  await p.waitForSelector("#bg-src:not([hidden])"); await p.click("#bg-run");
  const t0 = Date.now();
  try { await p.waitForFunction(() => !document.getElementById("bg-dl").disabled, null, { timeout: 240000 }); } catch { /* reported below */ }
  const msg = await p.textContent("#bg-msg");
  const done = await p.evaluate(() => !document.getElementById("bg-dl").disabled);
  ck("background removal finished with the real model", done, `${((Date.now() - t0) / 1000).toFixed(0)}s · ${msg}`);
  if (done) {
    const st = await p.evaluate(() => { const c = document.getElementById("bg-out"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let t = 0, o = 0; for (let i = 3; i < d.length; i += 4) { if (d[i] < 40) t++; else if (d[i] > 215) o++; } const n = d.length / 4; const mid = c.getContext("2d").getImageData(Math.floor(c.width / 2), Math.floor(c.height * 0.25), 1, 1).data[3]; const corner = c.getContext("2d").getImageData(5, 5, 1, 1).data[3]; return { transparent: t / n, opaque: o / n, mid, corner, w: c.width, h: c.height }; });
    console.log("alpha stats", JSON.stringify(st));
    ck("a real part of the photo became transparent (10%-75%)", st.transparent > 0.1 && st.transparent < 0.75);
    ck("the person (face area) stays opaque", st.mid > 200);
    ck("the top-left corner background is transparent", st.corner < 60);
    const dl = p.waitForEvent("download"); await p.click("#bg-dl"); const d = await dl; ck("PNG download", d.suggestedFilename() === "aio-no-background.png");
    await p.locator("#bg-out").screenshot({ path: "bg-result.png" });
  }
  ck("no page errors during background removal", errs.length === 0, errs.join(" | ").slice(0, 200));
  await b.close();
}
srv.close(); console.log(`${pass}/${pass + fail} checks passed`); process.exit(fail ? 1 : 0);
