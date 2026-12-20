import { RPS, rpsResult } from "./logic.js?v=20261220c";
import { gameShell, gs } from "./shell.js?v=20261220c";

const ICON = {
  rock: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 30c-2-6 0-12 6-14l3-5c2-3 6-2 7 1 3-2 7 0 7 4 3 0 5 3 5 6 0 8-6 14-14 14-7 0-12-2-14-6z"/></svg>',
  paper: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="11" y="6" width="26" height="36" rx="4"/><path d="M17 16h14M17 23h14M17 30h9"/></svg>',
  scissors: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="14" cy="35" r="5"/><circle cx="34" cy="35" r="5"/><path d="M17 31 34 8M31 31 14 8"/></svg>'
};
const LABEL = { rock: "Rock", paper: "Paper", scissors: "Scissors" };
export function rps(root) {
  const el = gameShell(root, { id: "rps", title: "Rock Paper Scissors", cat: "Quick", desc: "Rock beats scissors, scissors beat paper, paper beats rock. Pick one and face the computer." });
  let sc = gs.get("rps.score", { w: 0, l: 0, d: 0, streak: 0, bestStreak: 0 }), last = null;
  const draw = () => {
    el.innerHTML = `<div class="scores"><div class="sb"><span>Wins</span><b id="w">${sc.w}</b></div><div class="sb"><span>Losses</span><b id="l">${sc.l}</b></div><div class="sb"><span>Draws</span><b id="d">${sc.d}</b></div><div class="sb"><span>Best streak</span><b>${sc.bestStreak}</b></div></div>
      <div class="rps-result" id="res" role="status" aria-live="polite">${last ? `<div class="vs"><div class="pick">${ICON[last.me]}<span>You: ${LABEL[last.me]}</span></div><span class="vs-t">vs</span><div class="pick">${ICON[last.cpu]}<span>Computer: ${LABEL[last.cpu]}</span></div></div>
        <p class="verdict ${last.r}" id="verdict">${last.r === "win" ? "You win this round!" : last.r === "lose" ? "Computer wins this round." : "It's a draw."}</p>` : `<p class="game-status">Make your move.</p>`}</div>
      <div class="rps-btns" role="group" aria-label="Choose">${RPS.map((k) => `<button type="button" class="rbtn" data-pick="${k}">${ICON[k]}<span>${LABEL[k]}</span></button>`).join("")}</div>
      <div class="row game-actions"><button type="button" class="btn" id="zero">Reset scores</button></div>`;
  };
  el.addEventListener("click", (e) => {
    const p = e.target.closest("[data-pick]");
    if (p) {
      const me = p.dataset.pick, cpu = RPS[Math.floor(Math.random() * 3)], r = rpsResult(me, cpu);
      if (r === "win") { sc.w++; sc.streak++; sc.bestStreak = Math.max(sc.bestStreak, sc.streak); } else { if (r === "lose") sc.l++; else sc.d++; sc.streak = 0; }
      gs.set("rps.score", sc); last = { me, cpu, r }; draw(); return;
    }
    if (e.target.closest("#zero")) { sc = { w: 0, l: 0, d: 0, streak: 0, bestStreak: 0 }; gs.set("rps.score", sc); last = null; draw(); }
  });
  draw();
}
