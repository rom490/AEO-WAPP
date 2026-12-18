import { toolPage, bindCopy } from "../ui.js";

export const OPS = {
  trim: (t) => t.replace(/^\s+|\s+$/g, "").split("\n").map((l) => l.trim()).join("\n"),
  spaces: (t) => t.split("\n").map((l) => l.replace(/[ \t\u00a0]+/g, " ").trim()).join("\n"),
  blank: (t) => t.split("\n").filter((l) => l.trim() !== "").join("\n"),
  dedupe: (t) => { const seen = new Set(); return t.split("\n").filter((l) => (seen.has(l) ? false : seen.add(l))).join("\n"); },
  sortAsc: (t) => t.split("\n").sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })).join("\n"),
  sortDesc: (t) => t.split("\n").sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: "base" })).join("\n")
};
export function formatter(root) {
  const body = toolPage(root, { id: "formatter", title: "Text formatter", desc: "Tidy text with one click. Each action changes the text below, and Undo steps back." });
  body.innerHTML = `
    <label class="lab" for="t">Your text<textarea class="field" id="t" style="min-height:260px" spellcheck="false" placeholder="Paste text, one item per line works best"></textarea></label>
    <div class="row" role="group" aria-label="Actions">
      <button type="button" class="btn" data-op="trim">Trim text</button>
      <button type="button" class="btn" data-op="spaces">Remove extra spaces</button>
      <button type="button" class="btn" data-op="blank">Remove empty lines</button>
      <button type="button" class="btn" data-op="dedupe">Remove duplicate lines</button>
      <button type="button" class="btn" data-op="sortAsc">Sort A → Z</button>
      <button type="button" class="btn" data-op="sortDesc">Sort Z → A</button>
    </div>
    <div class="msg" id="msg" role="status" aria-live="polite"></div>
    <div class="row"><button type="button" class="btn" id="undo" disabled>Undo</button><button type="button" class="btn primary" id="copy">Copy text</button><button type="button" class="btn" id="clear">Clear</button></div>`;
  const $ = (s) => body.querySelector(s), t = $("#t"), msg = $("#msg");
  const hist = [];
  const say = (m) => { msg.textContent = m; msg.className = "msg " + (m ? "ok" : ""); };
  const push = () => { hist.push(t.value); $("#undo").disabled = false; };
  body.querySelectorAll("[data-op]").forEach((b) => b.addEventListener("click", () => {
    if (!t.value) { say("Add some text first."); return; }
    const before = t.value, after = OPS[b.dataset.op](before);
    if (after === before) { say("Nothing to change."); return; }
    push(); t.value = after; say(`${b.textContent}: done.`);
  }));
  $("#undo").addEventListener("click", () => { if (hist.length) { t.value = hist.pop(); say("Undone."); } $("#undo").disabled = !hist.length; });
  $("#clear").addEventListener("click", () => { if (t.value) { push(); t.value = ""; say("Cleared. Undo brings it back."); } t.focus(); });
  bindCopy($("#copy"), () => t.value);
}
