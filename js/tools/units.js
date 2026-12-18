import { toolPage } from "../ui.js";

/* factor = how many base units in one of this unit */
export const CATS = {
  length: { label: "Length", base: "m", units: { mm: ["Millimetre", 0.001], cm: ["Centimetre", 0.01], m: ["Metre", 1], km: ["Kilometre", 1000], in: ["Inch", 0.0254], ft: ["Foot", 0.3048], yd: ["Yard", 0.9144], mi: ["Mile", 1609.344] } },
  weight: { label: "Weight", base: "kg", units: { mg: ["Milligram", 1e-6], g: ["Gram", 0.001], kg: ["Kilogram", 1], t: ["Tonne (metric)", 1000], oz: ["Ounce", 0.028349523125], lb: ["Pound", 0.45359237], st: ["Stone", 6.35029318] } },
  temperature: { label: "Temperature", units: { C: ["Celsius", 0], F: ["Fahrenheit", 0], K: ["Kelvin", 0] } },
  data: { label: "Data", base: "B", units: { bit: ["Bit", 0.125], B: ["Byte", 1], KB: ["Kilobyte (1000 B)", 1e3], MB: ["Megabyte (1000² B)", 1e6], GB: ["Gigabyte (1000³ B)", 1e9], TB: ["Terabyte (1000⁴ B)", 1e12], KiB: ["Kibibyte (1024 B)", 1024], MiB: ["Mebibyte (1024² B)", 1048576], GiB: ["Gibibyte (1024³ B)", 1073741824], TiB: ["Tebibyte (1024⁴ B)", 1099511627776] } }
};
const toC = { C: (x) => x, F: (x) => (x - 32) * 5 / 9, K: (x) => x - 273.15 };
const fromC = { C: (x) => x, F: (x) => x * 9 / 5 + 32, K: (x) => x + 273.15 };
export function convert(cat, from, to, v) {
  if (cat === "temperature") {
    const c = toC[from](v);
    if (c < -273.15 - 1e-9) return { error: "That is below absolute zero." };
    return { value: fromC[to](c) };
  }
  const u = CATS[cat].units;
  return { value: v * u[from][1] / u[to][1] };
}
export function fmt(n) {
  if (!isFinite(n)) return "—";
  if (n === 0) return "0";
  const a = Math.abs(n);
  if (a >= 1e15 || a < 1e-6) return n.toExponential(6).replace(/\.?0+e/, "e");
  return n.toLocaleString("en-US", { maximumSignificantDigits: 10 });
}

export function unitsTool(root) {
  const body = toolPage(root, { id: "units", title: "Unit converter", desc: "Convert length, weight, temperature and data sizes. Data shows both decimal (KB) and binary (KiB) units." });
  body.innerHTML = `
    <div class="row" role="group" aria-label="Category">${Object.entries(CATS).map(([k, c]) => `<button type="button" class="chip" data-c="${k}" aria-pressed="false">${c.label}</button>`).join("")}</div>
    <div class="conv">
      <label class="lab" for="val">Value<input class="input" id="val" type="number" step="any" inputmode="decimal" value="1"></label>
      <label class="lab" for="from">From<select class="input" id="from"></select></label>
      <button type="button" class="btn" id="swap" aria-label="Swap units">⇄</button>
      <label class="lab" for="to">To<select class="input" id="to"></select></label>
    </div>
    <div class="msg" id="msg" role="status" aria-live="polite"></div>
    <div class="stat"><span id="eq">Result</span><b class="big" id="res" aria-live="polite">—</b></div>`;
  const $ = (s) => body.querySelector(s);
  let cat = "length";
  const fill = () => {
    const opts = Object.entries(CATS[cat].units).map(([k, [n]]) => `<option value="${k}">${k} · ${n}</option>`).join("");
    $("#from").innerHTML = opts; $("#to").innerHTML = opts;
    const keys = Object.keys(CATS[cat].units);
    $("#from").value = keys[cat === "temperature" ? 0 : cat === "length" ? keys.indexOf("km") : cat === "weight" ? keys.indexOf("kg") : keys.indexOf("MB")];
    $("#to").value = keys[cat === "temperature" ? 1 : cat === "length" ? keys.indexOf("mi") : cat === "weight" ? keys.indexOf("lb") : keys.indexOf("MiB")];
    body.querySelectorAll("[data-c]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.c === cat));
  };
  const run = () => {
    const raw = $("#val").value, v = parseFloat(raw), msg = $("#msg");
    msg.className = "msg"; msg.textContent = "";
    if (raw === "" || !isFinite(v)) { $("#res").textContent = "—"; $("#eq").textContent = "Result"; msg.textContent = "Enter a number to convert."; msg.className = "msg err"; return; }
    const r = convert(cat, $("#from").value, $("#to").value, v);
    if (r.error) { $("#res").textContent = "—"; msg.textContent = r.error; msg.className = "msg err"; return; }
    $("#res").textContent = `${fmt(r.value)} ${$("#to").value === "C" || $("#to").value === "F" ? "°" + $("#to").value : $("#to").value}`;
    $("#eq").textContent = `${fmt(v)} ${$("#from").value} =`;
  };
  body.querySelectorAll("[data-c]").forEach((b) => b.addEventListener("click", () => { cat = b.dataset.c; fill(); run(); }));
  body.addEventListener("input", (e) => { if (e.target.matches("#val,#from,#to")) run(); });
  $("#swap").addEventListener("click", () => { const f = $("#from").value; $("#from").value = $("#to").value; $("#to").value = f; run(); });
  fill(); run();
}
