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
    ${cards ? `<div class="grid">${cards}</div>` : `<div class="notice"><p>This section is being built in the next phase. Nothing is faked here: it will appear as soon as it works.</p></div>`}`;
}
