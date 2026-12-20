import { winner, cpuMove } from "./logic.js?v=20261220d";
import { gameShell, gs, later } from "./shell.js?v=20261220d";

const MODES = [["pvp", "2 players"], ["easy", "Computer: easy"], ["medium", "Computer: medium"]];
export function tictactoe(root) {
  const el = gameShell(root, { id: "tictactoe", title: "Tic-Tac-Toe", cat: "Classic", desc: "Three in a row wins. Play a friend on the same screen or beat the computer." });
  let mode = gs.get("ttt.mode", "medium"); if (!MODES.some((m) => m[0] === mode)) mode = "medium";
  let score = gs.get("ttt.score", { x: 0, o: 0, d: 0 });
  let b, turn, over, line, busy;
  const reset = () => { b = Array(9).fill(null); turn = "X"; over = false; line = []; busy = false; };
  const name = (m) => (m === "X" ? "X" : mode === "pvp" ? "O" : "Computer (O)");
  const status = () => (over ? (line.length ? `${name(b[line[0]])} wins this round` : "It's a draw") : busy ? "Computer is thinking…" : `${turn}'s turn`);
  const draw = () => {
    el.innerHTML = `<div class="chips-row" role="group" aria-label="Game mode">${MODES.map(([id, l]) => `<button type="button" class="chip" data-mode="${id}" aria-pressed="${id === mode}">${l}</button>`).join("")}</div>
      <div class="scores"><div class="sb"><span>X</span><b id="sx">${score.x}</b></div><div class="sb"><span>${mode === "pvp" ? "O" : "Computer"}</span><b id="so">${score.o}</b></div><div class="sb"><span>Draws</span><b id="sd">${score.d}</b></div></div>
      <p class="game-status" id="st" role="status" aria-live="polite">${status()}</p>
      <div class="ttt" role="grid" aria-label="Tic-Tac-Toe board">${b.map((v, i) => `<button type="button" class="cell${v ? " m-" + v : ""}${line.includes(i) ? " win" : ""}" data-i="${i}" role="gridcell" aria-label="Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}: ${v || "empty"}"${v || over || busy ? " disabled" : ""}>${v || ""}</button>`).join("")}</div>
      <div class="row game-actions"><button type="button" class="btn primary" id="again">${over ? "Play again" : "Restart round"}</button><button type="button" class="btn" id="zero">Reset scores</button></div>`;
  };
  const finish = () => {
    const w = winner(b);
    if (w) { over = true; line = w.line; score[w.mark === "X" ? "x" : "o"]++; }
    else if (b.every(Boolean)) { over = true; score.d++; }
    if (over) gs.set("ttt.score", score);
    return over;
  };
  const play = (i) => {
    if (over || busy || b[i]) return;
    b[i] = turn; turn = turn === "X" ? "O" : "X";
    if (finish()) { draw(); return; }
    if (mode !== "pvp" && turn === "O") { busy = true; draw(); later(() => { b[cpuMove(b, mode)] = "O"; turn = "X"; busy = false; finish(); draw(); }, 380); return; }
    draw();
  };
  el.addEventListener("click", (e) => {
    const c = e.target.closest("[data-i]"); if (c) return play(+c.dataset.i);
    const m = e.target.closest("[data-mode]"); if (m) { mode = m.dataset.mode; gs.set("ttt.mode", mode); reset(); return draw(); }
    if (e.target.closest("#again")) { reset(); return draw(); }
    if (e.target.closest("#zero")) { score = { x: 0, o: 0, d: 0 }; gs.set("ttt.score", score); reset(); draw(); }
  });
  reset(); draw();
}
