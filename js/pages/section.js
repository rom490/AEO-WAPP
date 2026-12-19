import { SECTIONS, ITEMS, TOOL_CATS } from "../registry.js";
import { icon } from "../icons.js";
import { esc } from "../util.js";
import { crumbs } from "../ui.js";

const card = (i, extra = "") => `<a class="card tool" href="${i.href}" data-cat="${esc(i.cat || "")}" data-k="${esc(`${i.title} ${i.desc} ${i.keys || ""} ${i.cat || ""}`.toLowerCase())}">
  <span class="ico">${icon(i.icon || "text")}</span><h3>${esc(i.title)}</h3><p>${esc(i.desc)}</p>
  <span class="card-foot"><span class="badge live">${esc(extra || i.cat || "Live")}</span><span class="go" aria-hidden="true">Open &rarr;</span></span></a>`;

export function section(root, id) {
  const s = SECTIONS.find((x) => x.id === id);
  const items = ITEMS.filter((i) => i.section === id);
  if (id === "tools") {
    root.innerHTML = `${crumbs({ label: "Home", href: "#/" }, s.title)}
      <header class="hero"><span class="eyebrow">${icon(s.icon)} ${items.length} tools</span><h1>Tools</h1><p>${esc(s.blurb)} Nothing you type is uploaded.</p></header>
      <div class="tool-filter"><form class="search" role="search" onsubmit="return false">${icon("search")}<label class="sr" for="tq">Search tools</label><input id="tq" type="search" placeholder="Search tools" autocomplete="off"></form>
        <div class="row" role="group" aria-label="Tool categories">${["All", ...TOOL_CATS].map((c) => `<button type="button" class="chip" data-tcat="${c}" aria-pressed="${c === "All"}">${c}</button>`).join("")}</div></div>
      <p class="pad-t" id="tcount" aria-live="polite" style="font-size:.9rem"></p>
      <div class="grid stagger pad-t" id="tlist">${items.map((i) => card(i)).join("")}</div>
      <div class="notice pad-t" id="tnone" hidden><p>No tools match that search. Try a different word or choose All.</p></div>`;
    let cat = "All";
    const q = root.querySelector("#tq");
    const apply = () => {
      const k = q.value.trim().toLowerCase(); let n = 0;
      root.querySelectorAll("#tlist .tool").forEach((c) => { const show = (cat === "All" || c.dataset.cat === cat) && (!k || c.dataset.k.includes(k)); c.hidden = !show; if (show) n++; });
      root.querySelector("#tcount").textContent = `${n} tool${n === 1 ? "" : "s"}`;
      root.querySelector("#tnone").hidden = n > 0;
    };
    q.addEventListener("input", apply);
    root.querySelector(".tool-filter").addEventListener("click", (e) => { const c = e.target.closest("[data-tcat]"); if (!c) return; cat = c.dataset.tcat; root.querySelectorAll("[data-tcat]").forEach((b) => b.setAttribute("aria-pressed", b === c)); apply(); });
    apply();
    return;
  }
  root.innerHTML = `${crumbs({ label: "Home", href: "#/" }, s.title)}
    <header class="hero"><span class="eyebrow">${icon(s.icon)} Offline helpers</span><h1>${esc(s.title)}</h1><p>${esc(s.blurb)}</p></header>
    <div class="notice info"><p><b>No live AI model is connected.</b> These helpers run in your browser, need no API key and send nothing anywhere. The prompt library is text you copy into another AI tool.</p></div>
    <div class="grid stagger pad-t">${items.map((i) => card(i, i.tag)).join("")}</div>
    <div class="panel pad-t"><h2>What AIO does not do</h2><ul class="plain"><li>It does not answer questions or generate text with an AI model.</li><li>It does not ask for API keys, accounts or payments.</li><li>The summarizer only picks sentences from your own text; it writes nothing new.</li></ul></div>`;
}
