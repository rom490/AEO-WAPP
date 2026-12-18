import { toolPage, bindCopy } from "../ui.js";

const SETS = { upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", lower: "abcdefghijklmnopqrstuvwxyz", digits: "0123456789", symbols: "!@#$%^&*()-_=+[]{};:,.?/" };
const AMBIG = /[Il1O0o]/g;

/* unbiased random integer in [0, max) using crypto only */
export function randInt(max) {
  const limit = Math.floor(0x100000000 / max) * max, buf = new Uint32Array(1);
  do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
  return buf[0] % max;
}
export function generate({ length, upper, lower, digits, symbols, noAmbig }) {
  const chosen = Object.entries({ upper, lower, digits, symbols }).filter(([, on]) => on).map(([k]) => (noAmbig ? SETS[k].replace(AMBIG, "") : SETS[k]));
  if (!chosen.length) return { error: "Select at least one character type." };
  if (length < chosen.length) return { error: "Length is too short for the selected types." };
  const pool = chosen.join("");
  const pw = chosen.map((s) => s[randInt(s.length)]);          // guarantee one of each type
  while (pw.length < length) pw.push(pool[randInt(pool.length)]);
  for (let i = pw.length - 1; i > 0; i--) { const j = randInt(i + 1); [pw[i], pw[j]] = [pw[j], pw[i]]; }
  return { password: pw.join(""), bits: Math.round(length * Math.log2(pool.length)) };
}

export function passwordTool(root) {
  const body = toolPage(root, { id: "password", title: "Password generator", desc: "Random passwords made with your browser's cryptographic generator. Nothing is sent or stored." });
  body.innerHTML = `
    <div class="pw"><output id="pw" aria-live="polite" for="len">—</output><button type="button" class="btn primary" id="copy">Copy</button></div>
    <div class="meter" aria-hidden="true"><i id="bar"></i></div><p id="strength" style="font-size:.9rem"></p>
    <label class="lab">Length: <b id="lv">16</b><input type="range" id="len" min="8" max="64" value="16" aria-label="Password length"></label>
    <div class="row" role="group" aria-label="Character types">
      <label class="check"><input type="checkbox" id="upper" checked> Uppercase</label>
      <label class="check"><input type="checkbox" id="lower" checked> Lowercase</label>
      <label class="check"><input type="checkbox" id="digits" checked> Numbers</label>
      <label class="check"><input type="checkbox" id="symbols" checked> Symbols</label>
      <label class="check"><input type="checkbox" id="noAmbig"> Avoid look-alikes (I l 1 O 0)</label>
    </div>
    <div class="msg" id="msg" role="status" aria-live="polite"></div>
    <div class="row"><button type="button" class="btn" id="gen">Generate new</button></div>`;
  const $ = (s) => body.querySelector(s);
  let current = "";
  const run = () => {
    const opt = { length: +$("#len").value, ...Object.fromEntries(["upper", "lower", "digits", "symbols", "noAmbig"].map((k) => [k, $("#" + k).checked])) };
    $("#lv").textContent = opt.length;
    const r = generate(opt);
    if (r.error) { current = ""; $("#pw").textContent = "—"; $("#msg").textContent = r.error; $("#msg").className = "msg err"; $("#bar").style.width = "0"; $("#strength").textContent = ""; return; }
    current = r.password; $("#pw").textContent = r.password; $("#msg").textContent = ""; $("#msg").className = "msg";
    const label = r.bits < 40 ? "Weak" : r.bits < 60 ? "Fair" : r.bits < 80 ? "Strong" : "Very strong";
    $("#bar").style.width = Math.min(100, r.bits / 1.28) + "%";
    $("#strength").textContent = `${label} · about ${r.bits} bits of entropy`;
  };
  body.addEventListener("input", (e) => { if (e.target.matches("#len,input[type=checkbox]")) run(); });
  $("#gen").addEventListener("click", run);
  bindCopy($("#copy"), () => current);
  run();
}
