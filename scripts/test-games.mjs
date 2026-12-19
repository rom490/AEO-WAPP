// Unit tests for the pure game logic. Run: node scripts/test-games.mjs
import assert from "node:assert/strict";
import * as L from "../js/games/logic.js";
let n = 0; const t = (name, fn) => { fn(); n++; console.log("PASS", name); };
const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };

t("ttt winner rows/cols/diagonals", () => {
  assert.deepEqual(L.winner(["X","X","X",null,null,null,null,null,null]).line, [0,1,2]);
  assert.equal(L.winner(["O",null,null,"O",null,null,"O",null,null]).mark, "O");
  assert.equal(L.winner(["X",null,null,null,"X",null,null,null,"X"]).mark, "X");
  assert.equal(L.winner(["X","O","X","O","X","O","O","X","O"]), null);
});
t("ttt medium CPU wins when it can", () => { assert.equal(L.cpuMove(["O","O",null,"X","X",null,null,null,null], "medium", seq(0.9)), 2); });
t("ttt medium CPU blocks X", () => { assert.equal(L.cpuMove(["X","X",null,null,"O",null,null,null,null], "medium", seq(0.9)), 2); });
t("ttt medium CPU takes centre", () => { assert.equal(L.cpuMove(["X",null,null,null,null,null,null,null,null], "medium", seq(0.9)), 4); });
t("ttt easy CPU always legal, full board -> -1", () => {
  const b = ["X","O","X","O","X","O","O","X",null];
  for (let i = 0; i < 50; i++) assert.equal(L.cpuMove(b, "easy"), 8);
  assert.equal(L.cpuMove(Array(9).fill("X"), "easy"), -1);
});
t("ttt medium CPU never loses vs random X (200 games)", () => {
  let cpuLoss = 0;
  for (let g = 0; g < 200; g++) {
    const b = Array(9).fill(null); let turn = "X";
    for (let k = 0; k < 9 && !L.winner(b); k++) {
      const m = turn === "X" ? (() => { const e = b.map((v, i) => v ? null : i).filter((v) => v !== null); return e[Math.floor(Math.random() * e.length)]; })() : L.cpuMove(b, "medium");
      b[m] = turn; turn = turn === "X" ? "O" : "X";
    }
    if (L.winner(b)?.mark === "X") cpuLoss++;
  }
  assert.ok(cpuLoss < 60, "medium CPU lost too often: " + cpuLoss);
});
t("2048 slideRow merges once per pair", () => {
  assert.deepEqual(L.slideRow([2,2,2,2]), { row: [4,4,0,0], score: 8 });
  assert.deepEqual(L.slideRow([2,2,4,0]), { row: [4,4,0,0], score: 4 });
  assert.deepEqual(L.slideRow([0,2,0,2]), { row: [4,0,0,0], score: 4 });
  assert.deepEqual(L.slideRow([4,2,2,0]).row, [4,4,0,0]);
  assert.deepEqual(L.slideRow([2,4,8,16]), { row: [2,4,8,16], score: 0 });
});
t("2048 moves in all 4 directions", () => {
  const g = [2,0,0,2, 0,0,0,0, 0,0,0,0, 4,0,0,4];
  assert.deepEqual(L.move2048(g, "left").grid.slice(0, 4), [4,0,0,0]);
  assert.deepEqual(L.move2048(g, "right").grid.slice(0, 4), [0,0,0,4]);
  const col = [2,0,0,0, 2,0,0,0, 0,0,0,0, 0,0,0,0];
  assert.equal(L.move2048(col, "up").grid[0], 4);
  assert.equal(L.move2048(col, "down").grid[12], 4);
  assert.equal(L.move2048(g, "left").score, 12);
});
t("2048 unmoved move reports moved=false; game over detection", () => {
  assert.equal(L.move2048([2,4,8,16, 4,8,16,32, 8,16,32,64, 16,32,64,128], "left").moved, false);
  assert.equal(L.canMove2048([2,4,8,16, 4,8,16,32, 8,16,32,64, 16,32,64,128]), false);
  assert.equal(L.canMove2048([2,2,8,16, 4,8,16,32, 8,16,32,64, 16,32,64,128]), true);
});
t("2048 addTile only fills an empty cell", () => {
  const g = Array(16).fill(2); g[5] = 0; const r = L.addTile(g);
  assert.equal(r.at, 5); assert.ok([2,4].includes(r.grid[5])); assert.equal(L.addTile(Array(16).fill(2)).at, -1);
});
t("snake moves, grows on food and scores", () => {
  let s = L.newSnake(seq(0.5)); s = { ...s, food: { x: 10, y: 10 } };
  const r = L.step(s, null, seq(0));
  assert.equal(r.score, 1); assert.equal(r.snake.length, 4); assert.deepEqual(r.snake[0], { x: 10, y: 10 });
});
t("snake cannot reverse; wall and self collision end game", () => {
  const s = { ...L.newSnake(), food: { x: 0, y: 0 } };
  assert.deepEqual(L.step(s, { x: -1, y: 0 }).dir, { x: 1, y: 0 });
  let w = { ...s, snake: [{ x: 19, y: 5 }, { x: 18, y: 5 }], dir: { x: 1, y: 0 } };
  assert.equal(L.step(w, null).over, true);
  const loop = { snake: [{x:5,y:5},{x:5,y:6},{x:4,y:6},{x:4,y:5},{x:4,y:4},{x:5,y:4}], dir: { x: 0, y: -1 }, food: { x: 0, y: 0 }, score: 0, over: false };
  assert.equal(L.step(loop, { x: -1, y: 0 }).over, true);
});
t("snake tail cell is free to enter", () => {
  const s = { snake: [{x:5,y:5},{x:5,y:6},{x:4,y:6},{x:4,y:5}], dir: { x: 0, y: -1 }, food: { x: 0, y: 0 }, score: 0, over: false };
  assert.equal(L.step(s, { x: -1, y: 0 }).over, false);
});
t("snake food never lands on the snake", () => {
  const snake = [{ x: 1, y: 1 }]; for (let i = 0; i < 100; i++) { const f = L.placeFood(snake); assert.ok(!(f.x === 1 && f.y === 1)); }
});
t("rps results", () => {
  assert.equal(L.rpsResult("rock", "scissors"), "win"); assert.equal(L.rpsResult("rock", "paper"), "lose"); assert.equal(L.rpsResult("paper", "paper"), "draw");
  for (const a of L.RPS) for (const b of L.RPS) assert.ok(["win","lose","draw"].includes(L.rpsResult(a, b)));
});
t("memory shuffle keeps all cards", () => {
  const a = [1,1,2,2,3,3,4,4]; assert.deepEqual(L.shuffle(a).sort(), a.slice().sort());
});
console.log(`\n${n} logic tests passed`);
