import { SECTIONS, CREATIVE, ITEMS } from "../registry.js";
import { icon } from "../icons.js";
import { esc } from "../util.js";

export function section(root, id) {
  const s = id === "creative" ? CREATIVE : SECTIONS.find((x) => x.id === id);
  const items = ITEMS.filter((i) => i.section === id);
  const cards = items.map((i) => i.ready
    ? `<a class="card" href="${i.href}"><span class="badge live">Live</span><h3>${esc(i.title)}</h3><p>${esc(i.desc)}</p></a>`
    : `<div class="card"><span class="badge">Coming soon</span><h3>${esc(i.title)}</h3><p>${esc(i.desc)}</p></div>`).join("");
  root.innerHTML = `
    <p class="crumbs"><a href="#/">Home</a> / ${esc(s.title)}</p>
    <header class="hero"><span class="eyebrow">${icon(s.icon)}</span><h1>${esc(s.title)}</h1><p>${esc(s.blurb)}</p></header>
    ${id === "ai" ? `<div class="notice info"><p><b>No live AI model.</b> These are offline helpers that run in your browser. AIO does not connect to any AI service.</p></div><div class="pad-t"></div>` : ""}
    ${cards ? `<div class="grid">${cards}</div>` : `<div class="notice"><p>This section is being built in the next phase. Nothing is faked here: it will appear as soon as it works.</p></div>`}`;
}
