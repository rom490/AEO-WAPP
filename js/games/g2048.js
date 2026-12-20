import { move2048, canMove2048, addTile } from "./logic.js?v=20261220c";
import { gameShell, gs, listen, onSwipe, dpad } from "./shell.js?v=20261220c";

export function g2048(root) {
  const el = gameShell(root, { id: "2048", title: "2048", cat: "Puzzle", desc: "Slide tiles with the arrow keys, WASD or a swipe. Equal tiles merge. Reach 2048." });
  let grid, score, best = gs.get("2048.best", 0), over, won, fresh = -1, merged = new Set();
  const start = () => { grid = Array(16).fill(0); score = 0; over = false; won = false; merged = new Set(); grid = addTile(addTile(grid).grid).grid; fresh = -1; };
  const draw = () => {
    el.innerHTML = `<div class="scores"><div class="sb"><span>Score</span><b id="sc">${score}</b></div><div class="sb"><span>Best</span><b id="bs">${best}</b></div></div>
      <p class="game-status" id="st" role="status" aria-live="polite">${over ? "No moves left. Game over." : won ? "You made 2048! Keep going if you like." : "Join the tiles."}</p>
      <div class="b2048" id="board" aria-label="2048 board">${grid.map((v, i) => `<div class="t t${v}${i === fresh ? " pop" : ""}${merged.has(i) ? " mrg" : ""}" data-v="${v}">${v || ""}</div>`).join("")}</div>
      ${dpad()}<div class="row game-actions"><button type="button" class="btn primary" id="again">New game</button></div>`;
  };
  const go = (dir) => {
    if (over) return;
    const r = move2048(grid, dir); if (!r.moved) return;
    merged = new Set(); r.grid.forEach((v, i) => { if (v && v !== grid[i] && v > 2 && r.score) merged.add(i); });
    const a = addTile(r.grid); grid = a.grid; fresh = a.at; score += r.score;
    if (score > best) { best = score; gs.set("2048.best", best); }
    if (!won && grid.includes(2048)) won = true;
    if (!canMove2048(grid)) over = true;
    draw();
  };
  const KEYS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", a: "left", d: "right", w: "up", s: "down", A: "left", D: "right", W: "up", S: "down" };
  listen(document, "keydown", (e) => { const d = KEYS[e.key]; if (!d || e.ctrlKey || e.metaKey || e.altKey) return; if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return; e.preventDefault(); go(d); });
  el.addEventListener("click", (e) => {
    const d = e.target.closest("[data-d]"); if (d) return go(d.dataset.d);
    if (e.target.closest("#again")) { start(); draw(); }
  });
  onSwipe(el, go);
  start(); draw();
}
