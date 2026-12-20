import { esc } from "../util.js";
import { crumbs, toast, copyWithToast } from "../ui.js";
import { engineBar, streamInto } from "../ai-ui.js";
import { stopLocal, isVision, pdfText, imageToDataUrl, toBase64, renderMd } from "../ai.js";

const BASE = "You are AIO Assistant, a helpful, accurate everyday assistant inside a free website. Answer in the language the user writes in. Be clear and concise. If you are not sure, say so instead of guessing. You cannot browse the web, so do not claim to have looked something up.";
const MODES = {
  ask: { label: "Ask anything", hint: "Ask a question…", sys: "" },
  write: { label: "Write & edit", hint: "e.g. Write a polite email asking for a deadline extension", sys: "Help with writing: drafting, rewriting, proofreading and tone. Return the finished text first, then one short note on what you changed." },
  translate: { label: "Translate", hint: "e.g. Translate to Hindi: Good morning, how are you?", sys: "You are a translator. Translate the user's text into the language they ask for (if none is given, translate to English; if the text is English, ask which language they want). Output the translation first, then a short pronunciation or usage note only if useful." },
  code: { label: "Code & debug", hint: "Paste code and the error, or describe what to build…", sys: "You are a careful programming assistant. For bugs: explain the cause, then show the corrected code in a fenced code block. For new code: give working code in a fenced block with a short explanation. Mention assumptions." },
  learn: { label: "Learn & research", hint: "e.g. Explain how DNS works, step by step", sys: "You are a patient tutor. Explain simply with a short example, then give 3 key points to remember. For research questions, say what is well established and what is uncertain, and suggest what to search for next." },
  doc: { label: "Analyze PDF / document", hint: "Attach a PDF or text file, then ask: Summarize this…", sys: "Answer using only the attached document. If the answer is not in the document, say so. Quote short phrases and mention page numbers when they are given.", pick: "doc" },
  image: { label: "Understand an image", hint: "Attach an image, then ask: What is in this picture?", sys: "Describe and analyze the attached image accurately. Read any visible text. Do not guess what you cannot see.", pick: "image" }
};

export function assistantPage(root) {
  root.innerHTML = `${crumbs({ label: "Home", href: "#/" }, { label: "AI", href: "#/ai" }, "Assistant")}
    <header class="hero"><span class="eyebrow">AI / Assistant</span><h1>Universal AI <span class="it">Assistant</span></h1>
      <p>One chat for questions, writing, translation, code, learning, PDFs and images. It is real AI: it runs on your own device for free, or through your own free Gemini key.</p></header>
    <section class="panel ai-panel" aria-label="AI assistant">
      <div id="bar"></div>
      <div class="row ai-modes" role="group" aria-label="Capabilities">${Object.entries(MODES).map(([k, m]) => `<button type="button" class="chip" data-mode="${k}" aria-pressed="${k === "ask"}">${m.label}</button>`).join("")}</div>
      <div class="chat-log" id="chat-log" role="log" aria-live="polite" aria-label="Conversation"><p class="chat-empty" id="chat-empty">Pick a capability above or just type below. Try: <button type="button" class="linklike" data-ex="Explain what an API is in simple words.">Explain what an API is</button> · <button type="button" class="linklike" data-ex="Translate to Gujarati: Thank you for your help.">Translate to Gujarati</button> · <button type="button" class="linklike" data-ex="Write a Python function that checks if a number is prime.">Write a prime checker</button></p></div>
      <div class="attach" id="attach" hidden><span id="attach-name"></span><button type="button" class="btn" id="attach-clear">Remove</button></div>
      <form class="composer" id="composer">
        <label class="sr" for="chat-in">Your message</label>
        <textarea class="field" id="chat-in" rows="2" placeholder="Ask a question…" spellcheck="true"></textarea>
        <div class="row">
          <button type="button" class="btn" id="chat-attach">Attach file or image</button>
          <input type="file" id="chat-file" hidden accept="image/*,application/pdf,.pdf,.txt,.md,.csv,.json,.html,.js,.py,.java,.c,.cpp,.css,.sql,.log">
          <button type="submit" class="btn primary" id="chat-send">Send</button>
          <button type="button" class="btn danger" id="chat-stop" hidden>Stop</button>
          <button type="button" class="btn" id="chat-clear">New chat</button>
        </div>
      </form>
      <p class="msg" id="chat-err" role="alert"></p>
    </section>`;
  const $ = (s) => root.querySelector(s);
  const bar = engineBar($("#bar"));
  const log = $("#chat-log"), input = $("#chat-in"), err = $("#chat-err");
  let mode = "ask", history = [], attach = null, busy = false, ctl = null;

  const say = (t) => { err.textContent = t || ""; err.className = "msg " + (t ? "err" : ""); };
  const setMode = (k) => {
    mode = k; root.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === k));
    input.placeholder = MODES[k].hint;
    if (MODES[k].pick) { $("#chat-file").accept = k === "image" ? "image/*" : "application/pdf,.pdf,.txt,.md,.csv,.json,.html,.js,.py,.java,.c,.cpp,.css,.sql,.log"; $("#chat-file").click(); }
    input.focus();
  };
  root.querySelector(".ai-modes").addEventListener("click", (e) => { const b = e.target.closest("[data-mode]"); if (b) setMode(b.dataset.mode); });
  root.addEventListener("click", (e) => { const x = e.target.closest("[data-ex]"); if (x) { input.value = x.dataset.ex; input.focus(); } });

  const bubble = (role, html) => {
    $("#chat-empty")?.remove();
    const d = document.createElement("div"); d.className = "bub " + role;
    d.innerHTML = `<span class="who">${role === "user" ? "You" : "AIO Assistant"}</span><div class="bub-body">${html}</div>`;
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  };

  /* attachments */
  $("#chat-attach").addEventListener("click", () => { $("#chat-file").accept = "image/*,application/pdf,.pdf,.txt,.md,.csv,.json,.html,.js,.py,.java,.c,.cpp,.css,.sql,.log"; $("#chat-file").click(); });
  $("#attach-clear").addEventListener("click", () => { attach = null; $("#attach").hidden = true; });
  $("#chat-file").addEventListener("change", async (e) => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return; say("");
    try {
      if (f.type.startsWith("image/")) { attach = { kind: "image", name: f.name, url: await imageToDataUrl(f) }; if (mode !== "image") setMode2("image"); }
      else if (f.type === "application/pdf" || /\.pdf$/i.test(f.name)) {
        if (f.size > 20 * 1024 * 1024) throw new Error("That PDF is larger than 20 MB.");
        const buf = await f.arrayBuffer(); const b64 = toBase64(buf.slice(0));
        const text = await pdfText(buf);
        attach = { kind: "doc", name: f.name, text, b64 }; if (mode !== "doc") setMode2("doc");
      } else {
        if (f.size > 2 * 1024 * 1024) throw new Error("Text files must be under 2 MB.");
        attach = { kind: "doc", name: f.name, text: await f.text() }; if (mode !== "doc") setMode2("doc");
      }
      $("#attach-name").textContent = `Attached: ${f.name}`; $("#attach").hidden = false;
      toast("File attached. Now type your question.");
    } catch (ex) { attach = null; $("#attach").hidden = true; say(ex.message || "Could not read that file."); }
  });
  const setMode2 = (k) => { mode = k; root.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === k)); input.placeholder = MODES[k].hint; };

  /* build the message list for the model, trimmed to fit small on-device context windows */
  const build = (cfg, docCtx) => {
    const local = cfg.engine === "local";
    const budget = local ? 7000 : 60000, docMax = local ? 9000 : 150000;
    let sys = BASE + (MODES[mode].sys ? "\n" + MODES[mode].sys : "");
    if (docCtx) sys += `\n\nAttached document "${docCtx.name}":\n"""\n${docCtx.text.slice(0, docMax)}\n"""` + (docCtx.text.length > docMax ? "\n(The document was longer; only the first part is included.)" : "");
    const out = []; let used = 0;
    for (let i = history.length - 1; i >= 0; i--) {
      const h = history[i], len = typeof h.content === "string" ? h.content.length : 400;
      if (used + len > budget && out.length) break; used += len; out.unshift(h);
    }
    return [{ role: "system", content: sys }, ...out];
  };
  let docCtx = null;

  $("#composer").addEventListener("submit", async (e) => {
    e.preventDefault(); if (busy) return;
    const text = input.value.trim(); say("");
    if (!text && !attach) { say("Type a message first."); return; }
    const cfg = bar.config();
    if (attach?.kind === "image" && !isVision(cfg.engine, cfg.model)) { say("The selected on-device model cannot read images. Choose the Vision model, or switch the engine to Gemini."); return; }
    let content = text || (attach?.kind === "image" ? "Describe this image." : "Summarize this document.");
    let shown = esc(text || (attach ? "(attached file)" : "")) + (attach ? `<br><small>📎 ${esc(attach.name)}</small>` : "");
    if (attach?.kind === "image") content = [{ type: "text", text: content }, { type: "image_url", image_url: { url: attach.url } }];
    if (attach?.kind === "doc") {
      if (!attach.text && cfg.engine === "gemini" && attach.b64) content = [{ type: "text", text: content }, { type: "pdf", data: attach.b64 }];
      else if (!attach.text) { say("No selectable text was found in that PDF (it may be a scan). Switch to the Gemini engine, which can read scanned PDFs."); return; }
      else docCtx = { name: attach.name, text: attach.text };
    }
    attach = null; $("#attach").hidden = true; input.value = "";
    /* older images are dropped from history to keep requests small */
    history.forEach((h) => { if (Array.isArray(h.content)) h.content = h.content.filter((p) => p.type === "text").map((p) => p.text).join("\n"); });
    history.push({ role: "user", content });
    bubble("user", shown.replace(/\n/g, "<br>"));
    const out = bubble("bot", `<p class="typing">Thinking…</p>`), body = out.querySelector(".bub-body");
    busy = true; $("#chat-send").hidden = true; $("#chat-stop").hidden = false; ctl = new AbortController();
    try {
      await bar.ready();
      body.innerHTML = `<p class="typing">Thinking…</p>`;
      const full = await streamInto(body, { engine: cfg.engine, model: cfg.model, messages: build(cfg, docCtx), signal: ctl.signal });
      history.push({ role: "assistant", content: full });
      const cp = document.createElement("button"); cp.type = "button"; cp.className = "btn"; cp.textContent = "Copy answer"; cp.addEventListener("click", () => copyWithToast(full)); out.appendChild(cp);
    } catch (ex) {
      history.pop();
      body.innerHTML = `<p class="err">${esc(ex.name === "AbortError" ? "Stopped." : ex.message || "Something went wrong.")}</p>`;
    } finally { busy = false; $("#chat-send").hidden = false; $("#chat-stop").hidden = true; log.scrollTop = log.scrollHeight; }
  });
  $("#chat-stop").addEventListener("click", () => { ctl?.abort(); stopLocal(); });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#composer").requestSubmit(); } });
  $("#chat-clear").addEventListener("click", () => { if (busy) return; history = []; docCtx = null; attach = null; $("#attach").hidden = true; log.innerHTML = `<p class="chat-empty" id="chat-empty">New chat started. Ask anything.</p>`; say(""); });
}
