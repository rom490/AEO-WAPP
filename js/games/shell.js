import { esc } from "../util.js?v=20261220d";
import { store } from "../store.js?v=20261220d";
import { crumbs, onLeave, saveBtn } from "../ui.js?v=20261220d";

export const gs = { get: (k, d) => store.get("game." + k, d), set: (k, v) => store.set("game." + k, v) };
export function gameShell(root, { id, title, desc, cat }) {
  root.innerHTML = `${crumbs({ label: "Home", href: "#/" }, { label: "Games", href: "#/games" }, title)}
    <header class="hero game-head"><div class="game-head-text"><span class="eyebrow">${esc(cat)}</span><h1>${esc(title)}</h1><p>${esc(desc)}</p></div>
      <div class="row"><a class="btn" href="#/games">&larr; All games</a>${saveBtn({ id: "game:" + id, title, href: "#/games/" + id, kind: "Game" })}</div></header>
    <div class="panel game" id="game"></div>`;
  return root.querySelector("#game");
}
/* timers / listeners that vanish when the player leaves the page */
export function every(fn, ms) { const id = setInterval(fn, ms); onLeave(() => clearInterval(id)); return id; }
export function later(fn, ms) { const id = setTimeout(fn, ms); onLeave(() => clearTimeout(id)); return id; }
export function listen(target, ev, fn, opts) { target.addEventListener(ev, fn, opts); onLeave(() => target.removeEventListener(ev, fn, opts)); }
/* swipe -> "left" | "right" | "up" | "down" */
export function onSwipe(el, cb, min = 28) {
  let sx = 0, sy = 0, on = false;
  el.addEventListener("touchstart", (e) => { const t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; on = true; }, { passive: true });
  el.addEventListener("touchend", (e) => {
    if (!on) return; on = false; const t = e.changedTouches[0]; const dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < min) return;
    cb(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
  }, { passive: true });
}
export const dpad = () => `<div class="dpad" aria-label="On-screen controls">
  <button type="button" class="btn" data-d="up" aria-label="Up">&uarr;</button>
  <button type="button" class="btn" data-d="left" aria-label="Left">&larr;</button>
  <button type="button" class="btn" data-d="down" aria-label="Down">&darr;</button>
  <button type="button" class="btn" data-d="right" aria-label="Right">&rarr;</button></div>`;
export const scoreBox = (label, id, val) => `<div class="sb"><span>${esc(label)}</span><b id="${id}">${val}</b></div>`;
