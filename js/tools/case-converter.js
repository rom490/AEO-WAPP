import { toolPage, bindCopy } from "../ui.js";

const words = (s) => s.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2").replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, "$1 $2").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
const perLine = (fn) => (s) => s.split("\n").map(fn).join("\n");
export const MODES = {
  upper: ["UPPERCASE", (s) => s.toUpperCase()],
  lower: ["lowercase", (s) => s.toLowerCase()],
  title: ["Title Case", (s) => s.toLowerCase().replace(/(^|[\s\-_/(\[])(\p{L})/gu, (m, a, b) => a + b.toUpperCase())],
  camel: ["camelCase", perLine((l) => words(l).map((w, i) => (i ? cap(w.toLowerCase()) : w.toLowerCase())).join(""))],
  snake: ["snake_case", perLine((l) => words(l).map((w) => w.toLowerCase()).join("_"))],
  kebab: ["kebab-case", perLine((l) => words(l).map((w) => w.toLowerCase()).join("-"))]
};

export function caseConverter(root) {
  const body = toolPage(root, { id: "case-converter", title: "Case converter", desc: "Change the case of your text. camelCase, snake_case and kebab-case are applied line by line." });
  body.innerHTML = `
    <label class="lab" for="in">Your text<textarea class="field" id="in" spellcheck="false" placeholder="Type or paste text"></textarea></label>
    <div class="row" role="group" aria-label="Choose a case">${Object.entries(MODES).map(([k, [l]]) => `<button type="button" class="btn mode" data-m="${k}" aria-pressed="false">${l}</button>`).join("")}</div>
    <label class="lab" for="out">Result<textarea class="out" id="out" readonly></textarea></label>
    <div class="row"><button type="button" class="btn primary" id="copy">Copy result</button><button type="button" class="btn" id="clear">Clear</button></div>`;
  const inp = body.querySelector("#in"), out = body.querySelector("#out");
  let mode = "title";
  const run = () => {
    out.value = MODES[mode][1](inp.value);
    body.querySelectorAll("[data-m]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === mode));
  };
  body.querySelectorAll("[data-m]").forEach((b) => b.addEventListener("click", () => { mode = b.dataset.m; run(); }));
  inp.addEventListener("input", run);
  bindCopy(body.querySelector("#copy"), () => out.value);
  body.querySelector("#clear").addEventListener("click", () => { inp.value = ""; run(); inp.focus(); });
  run();
}
