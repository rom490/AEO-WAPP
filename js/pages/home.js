import { SECTIONS, CREATIVE, ITEMS, search } from "../registry.js";
import { icon } from "../icons.js";
import { esc } from "../util.js";
import { store } from "../store.js";

const CHIPS = {
  learn: ["Programming", "Cybersecurity", "Web", "Cloud", "Creative", "Technology"],
  creative: ["Design", "Typography", "Colour", "Photography", "Video", "Free assets"]
};
const tile = (s, cls) => {
  const live = ITEMS.filter((i) => i.section === s.id && i.ready).map((i) => i.title);
  const chips = (live.length ? live : CHIPS[s.id] || []).slice(0, cls.includes("t-xl") ? 6 : 4);
  return `<a class="tile ${cls}" href="${s.href}"><span class="ico">${icon(s.icon)}</span><h3>${esc(s.title)}</h3><p>${esc(s.blurb)}</p>
    <span class="chips" aria-hidden="true">${chips.map((c) => `<span>${esc(c)}</span>`).join("")}</span><span class="go" aria-hidden="true">Open &rarr;</span></a>`;
};
const itemCard = (i) => i.ready
  ? `<a class="card" href="${i.href}"><span class="badge live">Live</span><h3>${esc(i.title)}</h3><p>${esc(i.desc)}</p></a>`
  : `<div class="card" aria-disabled="true"><span class="badge">Coming soon</span><h3>${esc(i.title)}</h3><p>${esc(i.desc)}</p></div>`;

export function home(root) {
  const cats = [SECTIONS.find((s) => s.id === "ai"), SECTIONS.find((s) => s.id === "tools"), SECTIONS.find((s) => s.id === "learn"), CREATIVE];
  const recent = ITEMS.filter((i) => i.ready && !i.featured).sort((a, b) => b.added.localeCompare(a.added)).slice(0, 4);
  root.innerHTML = `
    <section class="hero hero-home">
      <span class="eyebrow pill">${store.get("name", "") ? "Welcome, " + esc(store.get("name", "")) : "All In One"}</span>
      <h1>Everything useful.<br><span class="grad">One free place.</span></h1>
      <p>AI prompts, everyday tools, learning resources and creative resources. No ads, no sign-up, no tracking.</p>
      <form class="search" role="search" id="home-search">
        ${icon("search")}
        <label class="sr" for="q">Search AIO</label>
        <input id="q" type="search" placeholder="Search tools, prompts, resources" autocomplete="off">
        <ul class="results" id="results" aria-live="polite"></ul>
      </form>
    </section>
    <section class="sec" aria-labelledby="h-cats"><div class="sec-head"><h2 id="h-cats">Explore</h2></div>
      <div class="bento">${tile(cats[0], "t-xl")}${tile(cats[1], "t-wide")}${tile(cats[2], "t-sm")}${tile(cats[3], "t-sm")}</div></section>
    <section class="sec" aria-labelledby="h-feat"><div class="sec-head"><h2 id="h-feat">Featured tools</h2><a href="#/tools">All tools</a></div>
      <div class="grid">${ITEMS.filter((i) => i.featured).map(itemCard).join("")}</div></section>
    ${recent.length ? `<section class="sec" aria-labelledby="h-new"><div class="sec-head"><h2 id="h-new">More to try</h2></div>
      <div class="grid">${recent.map(itemCard).join("")}</div></section>` : ""}
    <section class="sec" aria-labelledby="h-quick"><div class="sec-head"><h2 id="h-quick">Quick access</h2></div>
      <div class="grid">
        <a class="card" href="#/tools/word-counter"><h3>Count words</h3><p>Paste text, see the numbers instantly.</p></a>
        <a class="card" href="#/profile"><h3>Switch theme</h3><p>Dark or light, saved on this device.</p></a>
      </div></section>`;
  const input = root.querySelector("#q"), out = root.querySelector("#results");
  const run = () => {
    const r = search(input.value);
    out.innerHTML = input.value.trim() && !r.length
      ? `<li><small>No results for “${esc(input.value.trim())}”.</small></li>`
      : r.map((x) => `<li><a href="${x.href}"><span>${esc(x.title)}</span><small>${x.ready === false ? "Coming soon" : ""}</small></a></li>`).join("");
  };
  input.addEventListener("input", run);
  root.querySelector("#home-search").addEventListener("submit", (e) => {
    e.preventDefault();
    const first = search(input.value)[0];
    if (first) location.hash = first.href;
  });
}
