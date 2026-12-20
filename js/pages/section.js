import { SECTIONS, ITEMS, TOOL_CATS } from "../registry.js";
import { icon } from "../icons.js";
import { esc } from "../util.js";
import { crumbs } from "../ui.js";

const card = (i, extra = "") => `<a class="card tool" href="${i.href}" data-cat="${esc(i.cat || "")}" data-k="${esc(`${i.title} ${i.desc} ${i.keys || ""} ${i.cat || ""}`.toLowerCase())}">
  <span class="ico" aria-hidden="true"></span><h3>${esc(i.title)}</h3><p>${esc(i.desc)}</p>
  <span class="card-foot"><span class="badge live">${esc(extra || i.cat || "Live")}</span><span class="go">Open Tool &rarr;</span></span></a>`;
const slab = (i, n) => `<a class="slab${n === 0 ? " big" : ""}" href="${i.href}"><div class="slab-bar"><span>aio/${esc(i.id)}</span><b>[${esc((i.tag || "free").toLowerCase())}]</b></div>
  <div class="slab-body"><h3>${esc(i.title)}<i></i></h3><p>${esc(i.desc)}</p><span class="run">${i.id === "assistant" ? "Try Now" : "Open Prompt Library"} &rarr;</span></div></a>`;

export function section(root, id) {
  const s = SECTIONS.find((x) => x.id === id);
  const items = ITEMS.filter((i) => i.section === id);
  if (id === "tools") {
    root.innerHTML = `${crumbs({ label: "Home", href: "#/" }, s.title)}
      <header class="mega"><div class="meta"><span><b>●</b> Directory</span><span>${items.length} tools</span><span>Nothing you type is uploaded</span></div><h1>Tools<sup>(${String(items.length).padStart(2, "0")})</sup></h1><p class="lede">${esc(s.blurb)}</p></header>
      <div class="tool-filter"><form class="search" role="search" onsubmit="return false">${icon("search")}<label class="sr" for="tq">Search tools</label><input id="tq" type="search" placeholder="Search tools" autocomplete="off"></form>
        <div class="row" role="group" aria-label="Tool categories">${["All", ...TOOL_CATS].map((c) => `<button type="button" class="chip" data-tcat="${c}" aria-pressed="${c === "All"}">${c}</button>`).join("")}</div></div>
      <p id="tcount" aria-live="polite"></p>
      <div id="tlist">${items.map((i) => card(i)).join("")}</div>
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
    <header class="mega ai-head"><div class="meta"><span><b>●</b> Workspace</span><span>real AI</span><span>free · private · no sign-up</span></div><h1>AI<span class="caret"></span></h1><p class="lede">${esc(s.blurb)}</p></header>
    <div class="bench">${items.map((i, n) => slab(i, n)).join("")}</div>
    <div class="notice ai-note pad-t"><p><b>How the AI works.</b> The assistant runs a small open model on your own device (free, private, one download that your browser keeps), or uses Google's Gemini with a free key that you paste in and that stays in your browser. AIO has no server and no account. Small on-device models are less capable than big hosted ones, and the assistant cannot browse the web.</p></div>`;
}
