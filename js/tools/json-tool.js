import { toolPage, bindCopy } from "../ui.js";

/* Strict JSON scanner used only to find WHERE an error is (newer browsers omit the position). */
export function locate(s) {
  let i = 0;
  const err = (msg, pos = i) => { throw { pos, msg: pos >= s.length && /^Expected/.test(msg) ? "Unexpected end of JSON, something is not closed" : msg }; };
  const ws = () => { while (i < s.length && " \t\n\r".includes(s[i])) i++; };
  const lit = (w) => { if (s.startsWith(w, i)) i += w.length; else err(`Unexpected text, expected "${w}"`); };
  const str = () => { i++; while (i < s.length) { const c = s[i]; if (c === '"') { i++; return; } if (c === "\\") { i += 2; continue; } if (c < " ") err("Line break or control character inside a string"); i++; } err("Unterminated string", s.length); };
  const num = () => { const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(s.slice(i)); if (!m) err(`Unexpected character "${s[i]}"`); i += m[0].length; };
  const val = () => {
    ws(); const c = s[i];
    if (c === "{") {
      i++; ws(); if (s[i] === "}") { i++; return; }
      for (;;) { ws(); if (s[i] !== '"') err("Expected a property name in double quotes"); str(); ws(); if (s[i] !== ":") err('Expected ":"'); i++; val(); ws(); if (s[i] === ",") { i++; continue; } if (s[i] === "}") { i++; return; } err('Expected "," or "}"'); }
    } else if (c === "[") {
      i++; ws(); if (s[i] === "]") { i++; return; }
      for (;;) { val(); ws(); if (s[i] === ",") { i++; continue; } if (s[i] === "]") { i++; return; } err('Expected "," or "]"'); }
    } else if (c === '"') str();
    else if (c === "t") lit("true"); else if (c === "f") lit("false"); else if (c === "n") lit("null");
    else if (c === undefined) err("Unexpected end of JSON", s.length);
    else num();
  };
  try { val(); ws(); if (i < s.length) err("Unexpected content after the JSON value"); } catch (e) { return e; }
  return null;
}
export function parseJson(text) {
  if (!text.trim()) return { error: "Enter some JSON first." };
  try { return { value: JSON.parse(text) }; }
  catch (e) {
    const at = locate(text);
    if (!at) return { error: e.message };
    const lines = text.slice(0, at.pos).split("\n");
    return { error: `${at.msg} (line ${lines.length}, column ${lines[lines.length - 1].length + 1})` };
  }
}
const describe = (v) => Array.isArray(v) ? `array with ${v.length} item${v.length === 1 ? "" : "s"}` : v === null ? "null" : typeof v === "object" ? `object with ${Object.keys(v).length} key${Object.keys(v).length === 1 ? "" : "s"}` : typeof v;

export function jsonTool(root) {
  const body = toolPage(root, { id: "json", title: "JSON formatter & validator", desc: "Check that JSON is valid, then pretty-print or minify it. Nothing leaves your browser." });
  body.innerHTML = `
    <label class="lab" for="in">JSON input<textarea class="field mono" id="in" spellcheck="false" placeholder='{"name": "AIO", "tags": ["a", "b"]}'></textarea></label>
    <div class="row">
      <button type="button" class="btn primary" id="val">Validate</button>
      <button type="button" class="btn" id="fmt">Format</button>
      <button type="button" class="btn" id="min">Minify</button>
      <label class="lab" style="grid-auto-flow:column;align-items:center">Indent
        <select class="input" id="ind" aria-label="Indent size"><option value="2">2 spaces</option><option value="4">4 spaces</option><option value="tab">Tab</option></select></label>
    </div>
    <div class="msg" id="msg" role="status" aria-live="polite"></div>
    <label class="lab" for="out">Output<textarea class="out mono" id="out" readonly></textarea></label>
    <div class="row"><button type="button" class="btn" id="copy">Copy output</button><button type="button" class="btn" id="use">Use output as input</button><button type="button" class="btn" id="clear">Clear</button></div>`;
  const $ = (s) => body.querySelector(s), inp = $("#in"), out = $("#out"), msg = $("#msg");
  const say = (t, ok) => { msg.textContent = t; msg.className = "msg " + (t ? (ok ? "ok" : "err") : ""); };
  const indent = () => ($("#ind").value === "tab" ? "\t" : +$("#ind").value);
  const act = (kind) => {
    const r = parseJson(inp.value);
    if (r.error) { out.value = ""; say(r.error, false); return; }
    if (kind === "fmt") out.value = JSON.stringify(r.value, null, indent());
    if (kind === "min") out.value = JSON.stringify(r.value);
    say(`Valid JSON: ${describe(r.value)}.`, true);
  };
  $("#val").addEventListener("click", () => act("val"));
  $("#fmt").addEventListener("click", () => act("fmt"));
  $("#min").addEventListener("click", () => act("min"));
  bindCopy($("#copy"), () => out.value);
  $("#use").addEventListener("click", () => { if (out.value) { inp.value = out.value; say("Output moved to input.", true); } else say("There is no output yet.", false); });
  $("#clear").addEventListener("click", () => { inp.value = ""; out.value = ""; say("", true); inp.focus(); });
}
