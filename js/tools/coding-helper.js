import { toolPage, bindCopy } from "../ui.js";
import { engineBar, streamInto } from "../ai-ui.js";
import { stopLocal } from "../ai.js";
import { esc } from "../util.js";

const LANGS = ["Auto-detect", "JavaScript", "TypeScript", "Python", "Java", "C", "C++", "C#", "PHP", "SQL", "HTML/CSS", "Bash", "Go", "Rust", "Kotlin", "Dart"];
const MODES = {
  generate: { label: "Generate code", hint: "Describe what the code should do…", sys: (l) => `You write correct, readable ${l} code. Return working code in one fenced code block, then a short explanation and how to run it. State any assumptions.` },
  explain: { label: "Explain code", hint: "Paste the code you want explained…", sys: (l) => `You explain ${l} code to a beginner. Give a one-sentence summary, then go through it step by step, then note any bugs or improvements.` },
  debug: { label: "Debug code", hint: "Paste the broken code, and the error message if you have one…", sys: (l) => `You debug ${l} code. First state the root cause in plain words. Then give the corrected full code in a fenced code block, and list exactly what you changed.` }
};
export function codingHelper(root) {
  const body = toolPage(root, { id: "coding-helper", title: "Coding Helper", desc: "Generate, explain and debug code with real AI. Runs on your device for free, or with your own free Gemini key." });
  body.innerHTML = `<div id="bar"></div>
    <div class="row" role="group" aria-label="What do you need">${Object.entries(MODES).map(([k, m]) => `<button type="button" class="chip" data-m="${k}" aria-pressed="${k === "generate"}">${m.label}</button>`).join("")}</div>
    <label class="lab" for="ch-lang">Language<select class="input" id="ch-lang">${LANGS.map((l) => `<option>${l}</option>`).join("")}</select></label>
    <label class="lab" for="ch-in">Your request or code<textarea class="field" id="ch-in" style="min-height:180px" spellcheck="false" placeholder="${esc(MODES.generate.hint)}"></textarea></label>
    <div class="row"><button type="button" class="btn primary" id="ch-run">Generate code</button><button type="button" class="btn danger" id="ch-stop" hidden>Stop</button><button type="button" class="btn" id="ch-copy" disabled>Copy answer</button></div>
    <p class="msg" id="ch-err" role="alert"></p>
    <div class="bub bot" id="ch-out" hidden><span class="who">Coding Helper</span><div class="bub-body" id="ch-body" aria-live="polite"></div></div>`;
  const $ = (s) => body.querySelector(s);
  const bar = engineBar($("#bar"), { code: true });
  let m = "generate", last = "", ctl = null;
  body.addEventListener("click", (e) => {
    const b = e.target.closest("[data-m]"); if (!b) return; m = b.dataset.m;
    body.querySelectorAll("[data-m]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    $("#ch-in").placeholder = MODES[m].hint; $("#ch-run").textContent = MODES[m].label;
  });
  bindCopy($("#ch-copy"), () => last);
  $("#ch-stop").addEventListener("click", () => { ctl?.abort(); stopLocal(); });
  $("#ch-run").addEventListener("click", async () => {
    const q = $("#ch-in").value.trim(), err = $("#ch-err"); err.textContent = ""; err.className = "msg";
    if (!q) { err.textContent = "Type or paste something first."; err.className = "msg err"; return; }
    const cfg = bar.config(), lang = $("#ch-lang").value === "Auto-detect" ? "the appropriate programming language" : $("#ch-lang").value;
    $("#ch-out").hidden = false; const out = $("#ch-body"); out.innerHTML = `<p class="typing">Thinking…</p>`;
    $("#ch-run").hidden = true; $("#ch-stop").hidden = false; ctl = new AbortController();
    try {
      await bar.ready(); out.innerHTML = `<p class="typing">Thinking…</p>`;
      last = await streamInto(out, { engine: cfg.engine, model: cfg.model, signal: ctl.signal, temperature: 0.3, maxTokens: 1400, messages: [{ role: "system", content: MODES[m].sys(lang) }, { role: "user", content: q.slice(0, cfg.engine === "local" ? 9000 : 100000) }] });
      $("#ch-copy").disabled = !last;
    } catch (ex) { out.innerHTML = `<p class="err">${esc(ex.name === "AbortError" ? "Stopped." : ex.message || "Something went wrong.")}</p>`; }
    finally { $("#ch-run").hidden = false; $("#ch-stop").hidden = true; }
  });
}
