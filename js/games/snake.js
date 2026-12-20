import { newSnake, step, SIZE } from "./logic.js?v=20261220c";
import { gameShell, gs, every, listen, onSwipe, dpad } from "./shell.js?v=20261220c";

const DIRS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
export function snake(root) {
  const el = gameShell(root, { id: "snake", title: "Snake", cat: "Arcade", desc: "Eat the food, grow longer, don't hit the wall or yourself. Arrows, WASD, swipe or the on-screen pad." });
  let s, best = gs.get("snake.best", 0), state = "idle", pending = null, timer = null, speed = 130;
  const CELL = 18;
  el.innerHTML = `<div class="scores"><div class="sb"><span>Score</span><b id="sc">0</b></div><div class="sb"><span>Best</span><b id="bs">${best}</b></div></div>
    <p class="game-status" id="st" role="status" aria-live="polite">Press Start or an arrow key.</p>
    <div class="snake-wrap"><canvas id="cv" width="${SIZE * CELL}" height="${SIZE * CELL}" aria-label="Snake game board" role="img"></canvas></div>
    ${dpad()}<div class="row game-actions"><button type="button" class="btn primary" id="go">Start</button><button type="button" class="btn" id="pause" disabled>Pause</button><button type="button" class="btn" id="again">Restart</button></div>`;
  const cv = el.querySelector("#cv"), ctx = cv.getContext("2d");
  const $ = (q) => el.querySelector(q);
  const css = (v) => getComputedStyle(document.body).getPropertyValue(v).trim();
  const paint = () => {
    const bg = css("--surface-2"), line = css("--border"), acc = css("--accent"), acc2 = css("--accent-text"), food = css("--warn");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.globalAlpha = .5;
    for (let i = 1; i < SIZE; i++) { ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, cv.height); ctx.moveTo(0, i * CELL); ctx.lineTo(cv.width, i * CELL); ctx.stroke(); }
    ctx.globalAlpha = 1;
    if (s.food) { ctx.fillStyle = food; ctx.beginPath(); ctx.arc(s.food.x * CELL + CELL / 2, s.food.y * CELL + CELL / 2, CELL * .34, 0, 7); ctx.fill(); }
    s.snake.forEach((p, i) => { ctx.fillStyle = i === 0 ? acc2 : acc; ctx.beginPath(); ctx.roundRect(p.x * CELL + 1, p.y * CELL + 1, CELL - 2, CELL - 2, i === 0 ? 7 : 5); ctx.fill(); });
  };
  const say = (t) => { $("#st").textContent = t; };
  const stop = () => { if (timer) clearInterval(timer); timer = null; };
  const tick = () => {
    s = step(s, pending); pending = null;
    $("#sc").textContent = s.score;
    if (s.over) {
      stop(); state = "over"; $("#pause").disabled = true; $("#go").textContent = "Start";
      if (s.score > best) { best = s.score; gs.set("snake.best", best); $("#bs").textContent = best; }
      say(`Game over. Score ${s.score}. Press Restart to try again.`);
    } else { const sp = Math.max(70, 130 - s.score * 3); if (sp !== speed) { speed = sp; stop(); timer = every(tick, speed); } }
    paint();
  };
  const begin = () => { if (state === "over") reset(); if (state === "running") return; state = "running"; stop(); timer = every(tick, speed); $("#pause").disabled = false; $("#pause").textContent = "Pause"; $("#go").textContent = "Running"; say("Go!"); };
  const pause = () => { if (state === "running") { stop(); state = "paused"; $("#pause").textContent = "Resume"; $("#go").textContent = "Start"; say("Paused."); } else if (state === "paused") begin(); };
  const reset = () => { stop(); s = newSnake(); pending = null; state = "idle"; speed = 130; $("#sc").textContent = 0; $("#pause").disabled = true; $("#pause").textContent = "Pause"; $("#go").textContent = "Start"; say("Press Start or an arrow key."); paint(); };
  const steer = (d) => { if (state === "idle" || state === "over") { if (state === "over") reset(); pending = DIRS[d]; begin(); return; } if (state === "paused") return; pending = DIRS[d]; };
  const KEYS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
  listen(document, "keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
    if (e.key === " " || e.key === "p" || e.key === "P") { if (e.key === " " && document.activeElement?.tagName === "BUTTON") return; e.preventDefault(); return pause(); }
    const d = KEYS[e.key]; if (!d) return; e.preventDefault(); steer(d);
  });
  el.addEventListener("click", (e) => {
    if (e.detail) e.target.closest("button")?.blur(); // after a mouse/touch click, let Space pause the game
    const d = e.target.closest("[data-d]"); if (d) return steer(d.dataset.d);
    if (e.target.closest("#go")) return begin();
    if (e.target.closest("#pause")) return pause();
    if (e.target.closest("#again")) { reset(); }
  });
  onSwipe(cv, steer);
  reset();
}
