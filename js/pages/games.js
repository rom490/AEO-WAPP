import { ITEMS } from "../registry.js?v=20261220e";
import { esc } from "../util.js?v=20261220e";
import { icon } from "../icons.js?v=20261220e";
import { ART } from "../games/art.js?v=20261220e";
import { gs } from "../games/shell.js?v=20261220e";
import { crumbs } from "../ui.js?v=20261220e";

const FEATURED = "2048";
const CATS = ["All", "Classic", "Puzzle", "Arcade", "Quick"];
const stat = (id) => {
  if (id === "tictactoe") { const s = gs.get("ttt.score", null); return s && (s.x + s.o + s.d) ? `X ${s.x} · O ${s.o} · Draws ${s.d}` : "No games yet"; }
  if (id === "memory") { const b = gs.get("memory.best", null); return b ? `Best: ${b} moves` : "No best yet"; }
  if (id === "2048") { const b = gs.get("2048.best", 0); return b ? `Best score: ${b}` : "No best yet"; }
  if (id === "snake") { const b = gs.get("snake.best", 0); return b ? `Best score: ${b}` : "No best yet"; }
  if (id === "rps") { const s = gs.get("rps.score", null); return s && (s.w + s.l + s.d) ? `Won ${s.w} · Lost ${s.l} · Draw ${s.d}` : "No rounds yet"; }
  return "";
};
export function gamesPage(root) {
  const games = ITEMS.filter((i) => i.section === "games");
  const feat = games.find((g) => g.id === FEATURED);
  const card = (g) => `<article class="gcard" data-cat="${esc(g.cat)}"><a class="gart" href="${g.href}" aria-label="Play ${esc(g.title)}" tabindex="-1">${ART[g.id]}</a>
    <div class="gbody"><span class="badge live">${esc(g.cat)}</span><h3>${esc(g.title)}</h3><p>${esc(g.desc)}</p><p class="gstat">${esc(stat(g.id))}</p>
    <a class="btn primary" href="${g.href}">${icon("play")} Play Now<span class="sr"> ${esc(g.title)}</span></a></div></article>`;
  root.innerHTML = `${crumbs({ label: "Home", href: "#/" }, "Games")}
    <header class="mega arc-head"><div class="meta"><span><b>●</b> Arcade</span><span>5 games</span><span>scores stay on this device</span></div><h1>Play<sup>(05)</sup></h1><p class="lede">Five little games. Original, light, and playable on a phone or a keyboard. Zero sign-ups.</p></header>
    <a class="featured" href="${feat.href}" aria-label="Featured game: ${esc(feat.title)}"><div class="featured-art">${ART[feat.id]}</div>
      <div class="featured-body"><span class="eyebrow">★ Featured</span><h2>${esc(feat.title)}</h2><p>${esc(feat.desc)} Arrow keys, WASD or swipe.</p><span class="btn primary">${icon("play")} Play Now</span></div></a>
    <section class="sec g-sec" aria-labelledby="g-all"><div class="sec-head"><h2 id="g-all">All games</h2></div>
      <div class="row" role="group" aria-label="Game categories">${CATS.map((c) => `<button type="button" class="chip" data-gcat="${c}" aria-pressed="${c === "All"}">${c}</button>`).join("")}</div>
      <p class="pad-t sr" id="gcount" aria-live="polite"></p>
      <div class="ggrid pad-t" id="glist">${games.map(card).join("")}</div></section>`;
  root.querySelector(".sec").addEventListener("click", (e) => {
    const c = e.target.closest("[data-gcat]"); if (!c) return;
    root.querySelectorAll("[data-gcat]").forEach((b) => b.setAttribute("aria-pressed", b === c));
    let n = 0; root.querySelectorAll(".gcard").forEach((g) => { const show = c.dataset.gcat === "All" || g.dataset.cat === c.dataset.gcat; g.hidden = !show; if (show) n++; });
    root.querySelector("#gcount").textContent = `${n} game${n === 1 ? "" : "s"}`;
  });
}
