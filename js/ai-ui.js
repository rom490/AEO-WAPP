/* Shared AI engine bar (engine, model, key, status) and streaming helper used by the Assistant and the Coding Helper. */
import { esc } from "./util.js";
import { settings, LOCAL_MODELS, CODE_MODEL, hasWebGPU, loadLocal, chat, renderMd } from "./ai.js";
import { copyWithToast } from "./ui.js";

export function engineBar(host, { code = false } = {}) {
  host.innerHTML = `<div class="ai-bar">
    <label class="lab" for="ai-eng">AI engine<select class="input" id="ai-eng"><option value="local">On this device (free, private, no key)</option><option value="gemini">Gemini (your own free API key)</option></select></label>
    <label class="lab" for="ai-mdl" id="ai-mdlw">On-device model<select class="input" id="ai-mdl">${LOCAL_MODELS.map((m) => `<option value="${m.id}">${esc(m.label)}</option>`).join("")}</select></label>
    <label class="lab" for="ai-key" id="ai-keyw" hidden>Gemini API key<input class="input" id="ai-key" type="password" autocomplete="off" spellcheck="false" placeholder="Paste your key"></label>
  </div>
  <p class="ai-help" id="ai-help"></p>
  <div class="ai-prog" id="ai-prog" hidden><progress max="1" value="0"></progress><span id="ai-ptxt"></span></div>`;
  const $ = (s) => host.querySelector(s);
  const eng = $("#ai-eng"), mdl = $("#ai-mdl"), key = $("#ai-key");
  eng.value = settings.engine(); mdl.value = code && settings.engine() === "local" && !localStorage.getItem("aio.aiModel") ? CODE_MODEL : settings.model(); key.value = settings.key();
  const paint = () => {
    const g = eng.value === "gemini";
    $("#ai-mdlw").hidden = g; $("#ai-keyw").hidden = !g;
    $("#ai-help").innerHTML = g
      ? `Your messages and files go to Google's Gemini API with your own free key. The key stays only in this browser. <a class="ext" href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">Get a free key ↗</a>`
      : hasWebGPU()
        ? "Runs on your own device. The first message downloads the model once (it is cached after that). Nothing you type leaves this browser."
        : `<b>This browser has no WebGPU</b>, so it cannot run the on-device model. Use a recent Chrome or Edge on a computer, or switch to the Gemini key option.`;
  };
  eng.addEventListener("change", () => { settings.set("aiEngine", eng.value); paint(); host.dispatchEvent(new CustomEvent("aio:engine", { bubbles: true })); });
  mdl.addEventListener("change", () => { settings.set("aiModel", mdl.value); host.dispatchEvent(new CustomEvent("aio:engine", { bubbles: true })); });
  key.addEventListener("input", () => { settings.set("aiKey", key.value.trim()); });
  paint();
  const prog = $("#ai-prog"), bar = prog.querySelector("progress"), txt = $("#ai-ptxt");
  return {
    config: () => ({ engine: eng.value, model: mdl.value }),
    /* make sure the chosen engine can answer; shows load progress for the on-device model */
    async ready() {
      const { engine, model } = this.config();
      if (engine === "gemini") { if (!key.value.trim()) throw new Error("Paste your free Gemini API key above first."); return; }
      prog.hidden = false;
      try { await loadLocal(model, (t, p) => { bar.value = p; txt.textContent = t; }); } finally { prog.hidden = true; }
    }
  };
}

/* stream an answer into `el` as formatted text; returns the full text */
export async function streamInto(el, args) {
  let full = "";
  for await (const t of chat(args)) { full += t; el.innerHTML = renderMd(full); }
  if (!full) el.textContent = "(No answer came back. Try again.)";
  return full;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-copycode]"); if (!b) return;
  copyWithToast(b.closest(".codeblock").querySelector("code").textContent);
});
