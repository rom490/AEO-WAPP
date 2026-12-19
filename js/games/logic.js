/* Pure game logic (no DOM). Unit-tested in scripts/test-games.mjs. */

/* ---------- Tic-Tac-Toe ---------- */
export const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export function winner(b) {
  for (const [a, c, d] of LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return { mark: b[a], line: [a, c, d] };
  return null;
}
/* CPU plays "O". easy = random. medium = win, block, centre, corner, with an occasional slip. */
export function cpuMove(b, level, rnd = Math.random) {
  const empty = b.map((v, i) => (v ? null : i)).filter((v) => v !== null);
  if (!empty.length) return -1;
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  if (level === "easy" || rnd() < 0.15) return pick(empty);
  const finishing = (m) => empty.find((i) => { const t = b.slice(); t[i] = m; return winner(t); });
  const w = finishing("O"); if (w !== undefined) return w;
  const k = finishing("X"); if (k !== undefined) return k;
  if (b[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter((i) => b[i] === null);
  return corners.length ? pick(corners) : pick(empty);
}

/* ---------- 2048 ---------- */
export function slideRow(row) {
  const a = row.filter(Boolean); const out = []; let score = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === a[i + 1]) { out.push(a[i] * 2); score += a[i] * 2; i++; } else out.push(a[i]);
  }
  while (out.length < 4) out.push(0);
  return { row: out, score };
}
const lineIdx = (dir) => {
  const all = [];
  for (let k = 0; k < 4; k++) {
    const l = [];
    for (let j = 0; j < 4; j++) l.push(dir === "left" ? k * 4 + j : dir === "right" ? k * 4 + 3 - j : dir === "up" ? j * 4 + k : (3 - j) * 4 + k);
    all.push(l);
  }
  return all;
};
export function move2048(grid, dir) {
  const g = grid.slice(); let score = 0, moved = false;
  for (const l of lineIdx(dir)) {
    const r = slideRow(l.map((i) => grid[i])); score += r.score;
    l.forEach((i, j) => { if (g[i] !== r.row[j]) moved = true; g[i] = r.row[j]; });
  }
  return { grid: g, score, moved };
}
export const canMove2048 = (g) => ["left", "right", "up", "down"].some((d) => move2048(g, d).moved);
export function addTile(g, rnd = Math.random) {
  const e = g.map((v, i) => (v ? null : i)).filter((v) => v !== null);
  if (!e.length) return { grid: g, at: -1 };
  const at = e[Math.floor(rnd() * e.length)]; const g2 = g.slice(); g2[at] = rnd() < 0.9 ? 2 : 4;
  return { grid: g2, at };
}

/* ---------- Snake ---------- */
export const SIZE = 20;
export function placeFood(snake, rnd = Math.random) {
  const free = [];
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (!snake.some((p) => p.x === x && p.y === y)) free.push({ x, y });
  return free.length ? free[Math.floor(rnd() * free.length)] : null;
}
export const newSnake = (rnd = Math.random) => {
  const snake = [{ x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }];
  return { snake, dir: { x: 1, y: 0 }, food: placeFood(snake, rnd), score: 0, over: false };
};
export function step(s, nextDir, rnd = Math.random) {
  if (s.over) return s;
  let dir = s.dir;
  if (nextDir && !(nextDir.x === -s.dir.x && nextDir.y === -s.dir.y)) dir = nextDir;
  const head = { x: s.snake[0].x + dir.x, y: s.snake[0].y + dir.y };
  const eat = !!s.food && head.x === s.food.x && head.y === s.food.y;
  const body = eat ? s.snake : s.snake.slice(0, -1);
  if (head.x < 0 || head.y < 0 || head.x >= SIZE || head.y >= SIZE || body.some((p) => p.x === head.x && p.y === head.y)) return { ...s, dir, over: true };
  const snake = [head, ...body];
  return { snake, dir, food: eat ? placeFood(snake, rnd) : s.food, score: s.score + (eat ? 1 : 0), over: false };
}

/* ---------- Rock Paper Scissors ---------- */
export const RPS = ["rock", "paper", "scissors"];
const BEATS = { rock: "scissors", paper: "rock", scissors: "paper" };
export const rpsResult = (me, cpu) => (me === cpu ? "draw" : BEATS[me] === cpu ? "win" : "lose");

/* ---------- Memory ---------- */
export function shuffle(a, rnd = Math.random) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
