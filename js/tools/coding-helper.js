import { toolPage, bindCopy } from "../ui.js?v=20261220b";
import { esc } from "../util.js?v=20261220b";

const LANGS = ["Auto-detect", "JavaScript", "TypeScript", "Python", "Java", "C", "C++", "C#", "PHP", "SQL", "HTML/CSS", "Bash", "Go", "Rust", "Kotlin", "Dart"];
const MODES = {
  generate: { label: "Generate code", hint: "Describe what the code should do…", build: (l, q) => `Act as a senior ${l} developer. Write correct, readable, well-commented ${l} code for the task below.\n\nTask:\n${q}\n\nRules:\n- Return the full working code in one code block.\n- Then explain how it works in simple steps and how to run it.\n- State any assumptions you made and ask me if something is unclear.` },
  explain: { label: "Explain code", hint: "Paste the code you want explained…", build: (l, q) => `Explain this ${l} code to a beginner.\n\nCode:\n${q}\n\nRules:\n- Start with a one-sentence summary of what it does.\n- Then go through it line by line or block by block in plain words.\n- Finish with any bugs, risks or improvements you notice.` },
  debug: { label: "Debug code", hint: "Paste the broken code, and the error message if you have one…", build: (l, q) => `Find and fix the bug in this ${l} code.\n\nCode and error:\n${q}\n\nRules:\n- First tell me the root cause in plain words.\n- Then give the corrected full code in one code block.\n- List exactly what you changed and why.\n- Tell me how to test that it is fixed.` }
};
/* Builds a ready-to-paste prompt. AIO does not run an AI model; paste the prompt into any AI chat. */
export function codingHelper(root) {
  const body = toolPage(root, { id: "coding-helper", title: "Coding Helper", desc: "Build a precise prompt to generate, explain or debug code, then copy it into any AI chat for a much better answer." });
  body.innerHTML = `<div class="notice info"><p>This tool writes the prompt for you. It does not run an AI itself: copy the result and paste it into the AI chat you like (ChatGPT, Gemini, Claude…).</p></div>
    <div class="row pad-t" role="group" aria-label="What do you need">${Object.entries(MODES).map(([k, m]) => `<button type="button" class="chip" data-m="${k}" aria-pressed="${k === "generate"}">${m.label}</button>`).join("")}</div>
    <label class="lab" for="ch-lang">Language<select class="input" id="ch-lang">${LANGS.map((l) => `<option>${l}</option>`).join("")}</select></label>
    <label class="lab" for="ch-in">Your request or code<textarea class="field" id="ch-in" style="min-height:180px" spellcheck="false" placeholder="${esc(MODES.generate.hint)}"></textarea></label>
    <div class="row"><button type="button" class="btn primary" id="ch-run">Build prompt</button><button type="button" class="btn" id="ch-copy" disabled>Copy prompt</button></div>
    <p class="msg" id="ch-err" role="alert"></p>
    <pre class="ptext" id="ch-body" hidden></pre>`;
  const $ = (s) => body.querySelector(s);
  let m = "generate", last = "";
  body.addEventListener("click", (e) => {
    const b = e.target.closest("[data-m]"); if (!b) return; m = b.dataset.m;
    body.querySelectorAll("[data-m]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    $("#ch-in").placeholder = MODES[m].hint;
  });
  bindCopy($("#ch-copy"), () => last);
  $("#ch-run").addEventListener("click", () => {
    const q = $("#ch-in").value.trim(), err = $("#ch-err"); err.textContent = ""; err.className = "msg";
    if (!q) { err.textContent = "Type or paste something first."; err.className = "msg err"; return; }
    const lang = $("#ch-lang").value === "Auto-detect" ? "programming" : $("#ch-lang").value;
    last = MODES[m].build(lang, q); const out = $("#ch-body"); out.hidden = false; out.textContent = last; $("#ch-copy").disabled = false;
  });
}
