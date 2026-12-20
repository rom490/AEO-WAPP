import { ITEMS, search } from "../registry.js?v=20261220d";
import { esc } from "../util.js?v=20261220d";
import { store } from "../store.js?v=20261220d";
import { onLeave } from "../ui.js?v=20261220d";

const tools = ITEMS.filter((i) => i.section === "tools");
const ai = ITEMS.filter((i) => i.section === "ai");
const games = ITEMS.filter((i) => i.section === "games");
const CHAPTERS = [
  ["01", "AI", "#/ai", "#8b5cf6", "#fff", "Ready-made prompts for writing, study, code and ideas that get better answers from any AI.", "Try Now"],
  ["02", "Tools", "#/tools", "#ff5c3a", "#0a0a0d", "QR codes, image background removal and a coding helper. All in your tab.", "Open Tools"],
  ["03", "Learn", "#/learn", "#f1eee7", "#0d0d11", "Free courses and references, five hand-picked per topic.", "Open Learn"],
  ["04", "Games", "#/games", "#c8f751", "#0a0a0d", "Five small games for a break. Scores stay on your device.", "Play Now"],
  ["05", "Creative", "#/creative", "#ff7ad9", "#0a0a0d", "Type, colour, photo and video resources.", "Open Creative"]
];
const LEARN = ["Programming", "Cybersecurity", "Web Development", "Cloud Computing", "Creative Skills", "Technology"];
const LEARN_IDS = ["programming", "cybersecurity", "web-development", "cloud", "creative-skills", "technology"];
const STICK = [["Tic-Tac-Toe", "tictactoe", "#fff", "-3deg"], ["Memory", "memory", "#ff7ad9", "2deg"], ["2048", "2048", "#ffd23f", "-1.5deg"], ["Snake", "snake", "#ff5c3a", "3deg"], ["Rock Paper Scissors", "rps", "#7fe0ff", "-2deg"]];
const MANIFESTO = "No accounts. No ads. No tracking. Just a drawer of useful things, a few good prompts and five games, running entirely in this tab.";
const HL = new Set(["accounts.", "ads.", "tracking."]);

export function home(root) {
  const name = store.get("name", "");
  const names = [...tools, ...ai, ...games].map((i) => `<span>${esc(i.title)}</span>`).join("");
  const words = MANIFESTO.split(" ").map((w) => `<span class="w${HL.has(w) ? " hl" : ""}">${esc(w)}</span>`).join(" ");
  root.innerHTML = `
    <section class="h-hero" aria-label="Welcome">
      <div class="h-meta"><span>${name ? "Hello, " + esc(name) : "(All In One)"}</span><span>Free · No login · Browser only</span></div>
      <div class="h-word" id="word" aria-hidden="true"><span>A</span><span>I</span><span class="o">O</span></div>
      <h1 class="sr">AIO — All In One: tools, prompts, lessons and games</h1>
      <div class="sticker s1" data-par="-0.08" aria-hidden="true">Free<br>forever<br>✦</div>
      <div class="sticker s2" data-par="0.12" aria-hidden="true">no sign-up</div>
      <div class="h-lower">
        <p class="h-say">Everything you reach for, <b>in one</b> place.</p>
        <div class="h-side">
          <p>Ready-made AI prompts, three useful tools, a prompt library, hand-picked lessons and small games. Free, with no sign-up.</p>
          <div class="row"><a class="btn primary" href="#/ai/prompts">Open Prompt Library</a><a class="btn" href="#/tools">Open Tools</a></div>
          <form class="h-search" role="search" onsubmit="return false"><label class="sr" for="q">Search AIO</label><input id="q" type="search" placeholder="Search tools, prompts, games…" autocomplete="off"></form>
          <ul class="results" id="results" aria-live="polite"></ul>
        </div>
      </div>
    </section>
    <div class="ticker" aria-hidden="true"><div class="track">${names}${names}</div></div>
    <div class="h-label reveal"><b>Index</b><span>(05)</span></div>
    <nav class="chapters" aria-label="Sections">${CHAPTERS.map(([n, t, href, c, ci, d, ct]) => `
      <a href="${href}" style="--c:${c};--ci:${ci}"><span class="no">${n}</span><span class="tt">${t}</span><span class="ch-b"><p>${esc(d)}</p><span class="ct">${esc(ct)} →</span></span></a>`).join("")}</nav>
    <p class="manifesto" id="manifesto" aria-label="${esc(MANIFESTO)}"><span aria-hidden="true">${words}</span></p>
    <section class="h-games" aria-labelledby="hg">
      <div class="h-label"><b>Arcade</b><span>(05 games)</span></div>
      <h2 id="hg" data-par="0.04">Play.</h2>
      <div class="stickers">${STICK.map(([t, id, c, r]) => `<a href="#/games/${id}" style="--c:${c};--r:${r}">${esc(t)}</a>`).join("")}</div>
      <a class="go-all" href="#/games">See all games — Click Here →</a>
    </section>
    <section class="h-learn" aria-labelledby="hl">
      <h2 id="hl">Learn</h2>
      <div><p style="margin-bottom:1rem">A small library. Five resources per topic, free to start, chosen so you do not have to search.</p>
      <ol>${LEARN.map((t, i) => `<li><a href="#/learn/${LEARN_IDS[i]}"><small>0${i + 1}</small>${t}</a></li>`).join("")}</ol></div>
    </section>
    <section class="h-about" aria-labelledby="ha">
      <figure class="about-photo reveal"><img src="assets/img/om.jpg" width="720" height="955" alt="Om, the creator of AIO, smiling with arms crossed" loading="lazy" decoding="async"><figcaption>Om · RM0</figcaption></figure>
      <div class="about-copy reveal d1">
        <div class="h-label"><b>About</b><span>(the person behind AIO)</span></div>
        <h2 id="ha">Hi, I'm <span class="it">Om.</span></h2>
        <p>I'm the owner and builder of AIO. I'm a BCA student studying IT and Cybersecurity in Gujarat, India, and I work as a frontend developer, video editor and motion designer under my creative brand, RM0.</p>
        <p>AIO started as a simple idea: keep the tools, prompts, lessons and games I reach for every day in one fast, free place, with no accounts and no ads.</p>
        <div class="about-links">
          <a class="btn primary" href="https://rom490.github.io/rom490/" target="_blank" rel="noopener noreferrer">My portfolio <span aria-hidden="true">↗</span><span class="sr"> (opens in a new tab)</span></a>
          <a class="btn" href="https://rom490.github.io/AIO/" target="_blank" rel="noopener noreferrer">Work with AIO <span aria-hidden="true">↗</span><span class="sr"> (opens in a new tab)</span></a>
        </div>
      </div>
    </section>
    <nav class="cta" aria-label="Start here">
      <a href="#/ai/prompts">Get AI Prompts <span>Try Now →</span></a>
      <a href="#/tools">Open the toolbox <span>Open Tools →</span></a>
      <a href="#/games/2048">Beat your 2048 <span>Play Now →</span></a>
    </nav>`;
  /* search */
  const q = root.querySelector("#q"), out = root.querySelector("#results");
  q.addEventListener("input", () => {
    const r = search(q.value);
    out.innerHTML = r.map((x) => `<li><a href="${x.href}"><span>${esc(x.title)}</span><small>${esc((x.desc || x.blurb || "").slice(0, 46))}</small></a></li>`).join("") || (q.value.trim() ? `<li><span class="dom" style="padding:.6rem 0;display:block">No matches</span></li>` : "");
  });
  motion(root);
}

function motion(root) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const letters = [...root.querySelectorAll("#word span")];
  const man = [...root.querySelectorAll("#manifesto .w")];
  const pars = [...root.querySelectorAll("[data-par]")];
  if (reduce) { man.forEach((w) => w.classList.add("lit")); return; }
  /* variable-font wordmark: pointer on desktop, slow wave on touch */
  let px = 0.5, py = 0.5, moved = false, t0 = performance.now(), raf = 0, cur = letters.map(() => 100);
  const onMove = (e) => { if (e.pointerType === "touch") return; moved = true; px = e.clientX / innerWidth; py = e.clientY / innerHeight; };
  addEventListener("pointermove", onMove, { passive: true });
  const frame = (t) => {
    raf = requestAnimationFrame(frame);
    if (scrollY > innerHeight * 1.1) return;
    letters.forEach((el, i) => {
      const target = moved ? 75 + 25 * Math.max(0, 1 - Math.abs(px * 3 - i - 0.5) / 1.6) : 87 + 13 * Math.sin((t - t0) / 900 + i * 1.3);
      cur[i] += (target - cur[i]) * 0.12;
      el.style.setProperty("--wd", cur[i].toFixed(1));
      el.style.setProperty("--wt", String(Math.round(520 + 280 * (moved ? 1 - py : (cur[i] - 75) / 25))));
    });
  };
  raf = requestAnimationFrame(frame);
  /* scroll: manifesto words light up, stickers drift */
  let ticking = false;
  const manEl = root.querySelector("#manifesto");
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const r = manEl.getBoundingClientRect(), vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height + vh * 0.2)));
      const n = Math.round(man.length * p);
      man.forEach((w, i) => w.classList.toggle("lit", i < n));
      pars.forEach((el) => { el.style.translate = `0 ${(scrollY * parseFloat(el.dataset.par)).toFixed(1)}px`; });
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  onLeave(() => { cancelAnimationFrame(raf); removeEventListener("pointermove", onMove); removeEventListener("scroll", onScroll); });
}
