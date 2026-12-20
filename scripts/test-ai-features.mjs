// Real-network checks that cannot run in a sandbox: background removal with the real model, PDF reading with pdf.js,
// and (informational) an on-device WebLLM generation if the runner exposes a WebGPU adapter.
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
/* ---- 2. PDF reading (pdf.js from cdnjs) + Gemini request shape, with a mocked Gemini reply ---- */
{
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 900 } }); await c.addInitScript(skip);
  let sent = null;
  await c.route("**/generativelanguage.googleapis.com/**", (r) => { sent = JSON.parse(r.request().postData()); r.fulfill({ status: 200, headers: { "content-type": "text/event-stream", "access-control-allow-origin": "*" }, body: 'data: {"candidates":[{"content":{"parts":[{"text":"The launch is on March 3rd."}]}}]}\n\n' }); });
  const p = await c.newPage(); await p.goto(SITE + "#/ai/assistant"); await p.selectOption("#ai-eng", "gemini"); await p.fill("#ai-key", "test");
  const stream = "BT /F1 18 Tf 50 700 Td (AIO launch plan. The launch date is March 3rd.) Tj ET";
  const objs = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>", "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>", `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  let pdf = "%PDF-1.4\n"; const off = []; objs.forEach((o, i) => { off.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xr = pdf.length; pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("") + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`;
  await p.setInputFiles("#chat-file", { name: "plan.pdf", mimeType: "application/pdf", buffer: Buffer.from(pdf) });
  await p.waitForSelector("#attach:not([hidden])", { timeout: 30000 });
  await p.fill("#chat-in", "When is the launch?"); await p.keyboard.press("Enter"); await p.waitForTimeout(1500);
  ck("PDF text extracted by pdf.js and sent as context", !!sent && /March 3rd/.test(sent.systemInstruction.parts[0].text));
  ck("answer rendered in the chat", /March 3rd/.test(await p.textContent("#chat-log")));
  await b.close();
}
/* ---- 3. on-device model (informational: runner has no real GPU) ---- */
{
  const b = await chromium.launch({ args: ["--enable-unsafe-webgpu", "--enable-features=Vulkan,WebGPU", "--use-angle=swiftshader", "--use-webgpu-adapter=swiftshader", "--disable-vulkan-surface"] });
  const c = await b.newContext({ viewport: { width: 1280, height: 900 } }); await c.addInitScript(skip);
  const p = await c.newPage(); await p.goto(SITE + "#/ai/assistant");
  const adapter = await p.evaluate(async () => { try { return !!(navigator.gpu && (await navigator.gpu.requestAdapter())); } catch { return false; } });
  console.log("INFO WebGPU adapter on runner:", adapter);
  if (adapter) {
    await p.selectOption("#ai-mdl", "Qwen2.5-0.5B-Instruct-q4f16_1-MLC");
    await p.fill("#chat-in", "Reply with exactly one word: ok"); await p.keyboard.press("Enter");
    try { await p.waitForFunction(() => { const b = document.querySelector(".bub.bot .bub-body"); return b && b.textContent.length > 0 && !/Thinking/.test(b.textContent); }, null, { timeout: 420000 }); } catch {}
    const ans = await p.textContent(".bub.bot .bub-body").catch(() => "");
    console.log("INFO on-device answer:", JSON.stringify(ans.slice(0, 200)));
    ck("on-device model produced an answer (informational)", ans.length > 0 && !/rror|could not/i.test(ans));
  } else {
    const t = await p.evaluate(() => 0); await p.fill("#chat-in", "hello"); await p.keyboard.press("Enter"); await p.waitForTimeout(1500);
    ck("no WebGPU -> clear message", /WebGPU|API key|free key/i.test(await p.textContent("#app, body")));
  }
  await b.close();
}
srv.close(); console.log(`${pass}/${pass + fail} checks passed`); process.exit(fail ? 1 : 0);
