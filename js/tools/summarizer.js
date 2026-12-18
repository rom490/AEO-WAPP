import { crumbs, saveBtn, bindCopy } from "../ui.js";
import { esc } from "../util.js";

const STOP = new Set("a about above after again against all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its just me more most my no nor not of off on once only or other our out over own same she should so some such than that the their theirs them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours".split(" "));
const ABBR = /(?:\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc|No|Fig)|\b[A-Z]|e\.g|i\.e)\.$/;

export function splitSentences(text) {
  const raw = text.replace(/\s+/g, " ").trim().match(/[^.!?]+(?:[.!?]+["'”’)\]]*|$)/g) || [];
  const out = [];
  for (const part of raw.map((s) => s.trim()).filter(Boolean)) {
    const prev = out[out.length - 1];
    if (prev && (ABBR.test(prev) || /^[a-z]/.test(part) || (/\d\.$/.test(prev) && /^\d/.test(part)))) out[out.length - 1] = prev + " " + part;
    else out.push(part);
  }
  return out;
}
const tokens = (s) => (s.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}']*/gu) || []).filter((w) => w.length > 2 && !STOP.has(w));

export function summarize(text, ratio) {
  const sents = splitSentences(text);
  if (sents.length < 3) return { sentences: sents, total: sents.length, tooShort: true };
  const freq = new Map();
  sents.forEach((s) => tokens(s).forEach((w) => freq.set(w, (freq.get(w) || 0) + 1)));
  const max = Math.max(...freq.values(), 1);
  const scored = sents.map((s, i) => {
    const t = tokens(s);
    const base = t.length ? t.reduce((a, w) => a + freq.get(w) / max, 0) / Math.pow(t.length, 0.6) : 0;
    return { i, s, score: base * (i === 0 ? 1.25 : 1) };
  });
  const n = Math.max(1, Math.min(sents.length, Math.round(sents.length * ratio)));
  const pick = scored.slice().sort((a, b) => b.score - a.score).slice(0, n).sort((a, b) => a.i - b.i);
  return { sentences: pick.map((p) => p.s), total: sents.length };
}
const wc = (t) => (t.trim().match(/\S+/g) || []).length;

export function summarizerPage(root) {
  root.innerHTML = `${crumbs({ label: "Home", href: "#/" }, { label: "AI", href: "#/ai" }, "Text summarizer")}
    <header class="hero"><h1>Text summarizer</h1><p>Paste an article or notes and get the most important sentences.</p><div>${saveBtn({ id: "tool:summarizer", title: "Text summarizer", href: "#/ai/summarizer", kind: "Tool" })}</div></header>
    <div class="notice info"><p><b>Offline tool, not a live AI model.</b> It scores sentences by how many frequent words they contain and returns the top ones in their original order. It never writes new text, so it works best on well-structured prose.</p></div>
    <div class="panel pad-t">
      <label class="lab" for="in">Text to summarise<textarea class="field" id="in" placeholder="Paste at least three sentences"></textarea></label>
      <label class="lab">Keep about <b id="pv">30%</b> of the sentences<input type="range" id="pct" min="10" max="70" step="5" value="30"></label>
      <div class="msg" id="msg" role="status" aria-live="polite"></div>
      <label class="lab" for="out">Summary<textarea class="out" id="out" readonly></textarea></label>
      <div class="row"><button type="button" class="btn primary" id="copy">Copy summary</button><button type="button" class="btn" id="clear">Clear</button></div>
    </div>`;
  const $ = (s) => root.querySelector(s), inp = $("#in"), out = $("#out"), msg = $("#msg");
  const run = () => {
    $("#pv").textContent = $("#pct").value + "%";
    if (!inp.value.trim()) { out.value = ""; msg.textContent = ""; msg.className = "msg"; return; }
    const r = summarize(inp.value, $("#pct").value / 100);
    if (r.tooShort) { out.value = ""; msg.textContent = "Add at least three sentences to summarise."; msg.className = "msg err"; return; }
    out.value = r.sentences.join(" ");
    msg.textContent = `Kept ${r.sentences.length} of ${r.total} sentences (${wc(inp.value)} → ${wc(out.value)} words).`; msg.className = "msg ok";
  };
  inp.addEventListener("input", run); $("#pct").addEventListener("input", run);
  bindCopy($("#copy"), () => out.value);
  $("#clear").addEventListener("click", () => { inp.value = ""; run(); inp.focus(); });
  run();
}
