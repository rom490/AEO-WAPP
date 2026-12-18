import { crumbs, saveBtn, bindCopy } from "../ui.js";

export const STEPS = [
  ["hidden", "Remove hidden characters (zero-width, BOM)", true, (t) => t.replace(/[\u200B-\u200D\u2060\uFEFF]/g, "")],
  ["nbsp", "Turn non-breaking spaces into normal spaces", true, (t) => t.replace(/\u00a0/g, " ")],
  ["quotes", "Replace curly quotes with plain quotes", true, (t) => t.replace(/[\u2018\u2019\u201B]/g, "'").replace(/[\u201C\u201D\u201F]/g, '"')],
  ["html", "Strip HTML tags", false, (t) => t.replace(/<[^>]*>/g, "")],
  ["unwrap", "Join hard-wrapped lines inside paragraphs", false, (t) => t.replace(/\r\n?/g, "\n").split(/\n{2,}/).map((p) => p.replace(/\s*\n\s*/g, " ")).join("\n\n")],
  ["spaces", "Collapse repeated spaces and tabs", true, (t) => t.replace(/[ \t]{2,}/g, " ")],
  ["trim", "Trim spaces at the start and end of each line", true, (t) => t.split("\n").map((l) => l.trim()).join("\n")],
  ["blank", "Reduce multiple blank lines to one", true, (t) => t.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n")]
];
export const clean = (t, on) => STEPS.reduce((s, [id, , , fn]) => (on.has(id) ? fn(s) : s), t).replace(/^\s+|\s+$/g, "");

export function cleanupPage(root) {
  root.innerHTML = `${crumbs({ label: "Home", href: "#/" }, { label: "AI", href: "#/ai" }, "Text cleanup")}
    <header class="hero"><h1>Text cleanup</h1><p>Fix messy pasted text: spacing, quotes, line breaks and hidden characters.</p><div>${saveBtn({ id: "tool:cleanup", title: "Text cleanup", href: "#/ai/cleanup", kind: "Tool" })}</div></header>
    <div class="notice info"><p><b>Offline tool, not a live AI model.</b> It applies fixed rules you can switch on or off.</p></div>
    <div class="panel pad-t">
      <label class="lab" for="in">Messy text<textarea class="field" id="in" spellcheck="false" placeholder="Paste text here"></textarea></label>
      <fieldset style="border:0;padding:0"><legend class="sr">Cleanup steps</legend><div class="row">${STEPS.map(([id, l, on]) => `<label class="check"><input type="checkbox" data-s="${id}" ${on ? "checked" : ""}> ${l}</label>`).join("")}</div></fieldset>
      <div class="msg" id="msg" role="status" aria-live="polite"></div>
      <label class="lab" for="out">Cleaned text<textarea class="out" id="out" readonly></textarea></label>
      <div class="row"><button type="button" class="btn primary" id="copy">Copy cleaned text</button><button type="button" class="btn" id="clear">Clear</button></div>
    </div>`;
  const $ = (s) => root.querySelector(s), inp = $("#in"), out = $("#out"), msg = $("#msg");
  const run = () => {
    const on = new Set([...root.querySelectorAll("[data-s]:checked")].map((c) => c.dataset.s));
    out.value = clean(inp.value, on);
    const d = inp.value.length - out.value.length;
    msg.textContent = inp.value ? (d > 0 ? `Removed ${d} character${d === 1 ? "" : "s"}.` : "Nothing needed cleaning with these settings.") : "";
    msg.className = "msg " + (inp.value ? "ok" : "");
  };
  inp.addEventListener("input", run); root.querySelector(".panel").addEventListener("change", (e) => { if (e.target.matches("[data-s]")) run(); });
  bindCopy($("#copy"), () => out.value);
  $("#clear").addEventListener("click", () => { inp.value = ""; run(); inp.focus(); });
  run();
}
