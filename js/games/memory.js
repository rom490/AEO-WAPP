import { shuffle } from "./logic.js?v=20261220d";
import { gameShell, gs, every, later } from "./shell.js?v=20261220d";

const SYM = ["★", "♥", "♦", "♣", "♠", "●", "▲", "■"];
export function memory(root) {
  const el = gameShell(root, { id: "memory", title: "Memory Match", cat: "Puzzle", desc: "Flip two cards at a time and find all eight pairs in as few moves as you can." });
  let cards, open, matched, moves, secs, timer, done, lock;
  let best = gs.get("memory.best", null);
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const stop = () => { if (timer) clearInterval(timer); timer = null; };
  const reset = () => { stop(); cards = shuffle([...SYM, ...SYM]); open = []; matched = new Set(); moves = 0; secs = 0; done = false; lock = false; };
  const draw = () => {
    el.innerHTML = `<div class="scores"><div class="sb"><span>Moves</span><b id="mv">${moves}</b></div><div class="sb"><span>Time</span><b id="tm">${fmt(secs)}</b></div><div class="sb"><span>Best (moves)</span><b>${best ?? "–"}</b></div></div>
      <p class="game-status" id="st" role="status" aria-live="polite">${done ? `Done! ${moves} moves in ${fmt(secs)}.` : "Find all the pairs."}</p>
      <div class="mem" role="grid" aria-label="Memory cards">${cards.map((s, i) => { const up = open.includes(i) || matched.has(i); return `<button type="button" class="mcard s${SYM.indexOf(s)}${up ? " up" : ""}${matched.has(i) ? " ok" : ""}" data-i="${i}" data-sym="${s}" aria-label="${up ? "Card " + s : "Hidden card"} ${i + 1}"${up || done ? " disabled" : ""}><span class="face">${up ? s : ""}</span></button>`; }).join("")}</div>
      <div class="row game-actions"><button type="button" class="btn primary" id="again">Restart</button></div>`;
  };
  const flip = (i) => {
    if (lock || done || open.includes(i) || matched.has(i)) return;
    if (!timer) timer = every(() => { secs++; const t = el.querySelector("#tm"); if (t) t.textContent = fmt(secs); }, 1000);
    open.push(i);
    if (open.length === 2) {
      moves++;
      const [a, b] = open;
      if (cards[a] === cards[b]) {
        matched.add(a); matched.add(b); open = [];
        if (matched.size === cards.length) { done = true; stop(); if (best === null || moves < best) { best = moves; gs.set("memory.best", best); } }
      } else { lock = true; draw(); later(() => { open = []; lock = false; draw(); }, 750); return; }
    }
    draw();
  };
  el.addEventListener("click", (e) => {
    const c = e.target.closest("[data-i]"); if (c) return flip(+c.dataset.i);
    if (e.target.closest("#again")) { reset(); draw(); }
  });
  reset(); draw();
}
