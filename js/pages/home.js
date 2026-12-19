import { ITEMS, search } from "../registry.js";
import { icon } from "../icons.js";
import { esc } from "../util.js";
import { store } from "../store.js";
import { ART } from "../games/art.js";

const tools = ITEMS.filter((i) => i.section === "tools");
const ai = ITEMS.filter((i) => i.section === "ai");
const games = ITEMS.filter((i) => i.section === "games");
const CHAPTERS = [
  ["01", "AI", "#/ai", "ai", "A prompt library plus offline text helpers. No AI model is connected, and nothing needs an API key.", `${ai.length} helpers`],
  ["02", "Tools", "#/tools", "tools", "Counters, converters, a JSON validator, QR codes and a password generator. Everything runs in your browser.", `${tools.length} tools`],
  ["03", "Learn", "#/learn", "learn", "Hand-picked free resources for programming, security, web, cloud, creative skills and technology.", "6 topics · 5 resources each"],
  ["04", "Games", "#/games", "games", "Tic-Tac-Toe, Memory Match, 2048, Snake and Rock Paper Scissors for a quick break.", `${games.length} games`],
  ["05", "Creative", "#/creative", "creative", "Design, typography, colour, photography and video resources.", "6 collections"]
];
const mini = (i) => `<a class="mini" href="${i.href}"><span class="ico">${icon(i.icon || "text")}</span><span><b>${esc(i.title)}</b><small>${esc(i.desc)}</small></span></a>`;

export function home(root) {
  const name = store.get("name", "");
  const marquee = [...tools, ...ai, ...games].map((i) => `<span>${esc(i.title)}</span>`).join("");
  root.innerHTML = `
    <section class="hero hero-home">
      <span class="eyebrow pill">${name ? "Welcome, " + esc(name) : "All In One"}</span>
      <h1>Tools, prompts,<br>lessons &amp; games.<br><span class="grad">All in one.</span></h1>
      <p class="lead">AIO is a free place to get things done and take a break: everyday tools, a prompt library, curated learning resources and small browser games. No ads. No sign-up. No tracking.</p>
      <div class="row cta"><a class="btn primary lg" href="#/tools">Explore tools ${icon("arrow")}</a><a class="btn lg" href="#/games">Play a game</a><a class="btn lg ghost" href="#/ai/prompts">Browse prompts</a></div>
      <form class="search" role="search" id="home-search">
        ${icon("search")}
        <label class="sr" for="q">Search AIO</label>
        <input id="q" type="search" placeholder="Search tools, prompts, games, resources" autocomplete="off">
        <ul class="results" id="results" aria-live="polite"></ul>
      </form>
    </section>
    <div class="marquee" aria-hidden="true"><div class="track">${marquee}${marquee}</div></div>

    <section class="sec reveal" aria-labelledby="h-ch"><div class="sec-head"><h2 id="h-ch">Everything in AIO</h2></div>
      <ol class="chapters">${CHAPTERS.map(([n, t, h, ic, d, c]) => `<li><a href="${h}"><span class="num">${n}</span><span class="ctitle">${t}</span><span class="cdesc">${esc(d)}</span><span class="cmeta">${esc(c)}</span><span class="carrow" aria-hidden="true">${icon("arrow")}</span></a></li>`).join("")}</ol></section>

    <section class="sec reveal" aria-labelledby="h-hi"><div class="sec-head"><h2 id="h-hi">Highlights</h2></div>
      <div class="bento">
        <a class="tile t-game" href="#/games/2048"><div class="tile-art">${ART["2048"]}</div><span class="eyebrow">Games</span><h3>Take a break with 2048</h3><p>Swipe or use the arrow keys. Your best score is saved on this device.</p><span class="go">Play now ${icon("arrow")}</span></a>
        <a class="tile t-prompt" href="#/ai/prompts"><span class="eyebrow">Prompt library</span><h3>Prompts you can paste and use</h3>
          <blockquote class="quote">Write a [LANGUAGE] function that [WHAT IT SHOULD DO]. Give me the code with short comments, two example calls and the edge cases I should test.</blockquote>
          <span class="go">Browse prompts ${icon("arrow")}</span></a>
        <a class="tile t-learn" href="#/learn"><span class="eyebrow">Learn</span><h3>Free resources, five per topic</h3><p>OWASP, MDN, AWS Skill Builder, DaVinci Resolve and more.</p><span class="go">Start learning ${icon("arrow")}</span></a>
        <a class="tile t-priv" href="#/profile"><span class="eyebrow">Privacy</span><h3>Yours, on your device</h3><p>No account. Saved items and scores never leave your browser.</p><span class="go">Open profile ${icon("arrow")}</span></a>
      </div></section>

    <section class="sec reveal" aria-labelledby="h-feat"><div class="sec-head"><h2 id="h-feat">Featured tools</h2><a href="#/tools">All tools</a></div>
      <div class="minis">${ITEMS.filter((i) => i.featured).map(mini).join("")}</div></section>

    <section class="sec reveal cta-band" aria-labelledby="h-end"><h2 id="h-end">Free, simple, yours.</h2><p>Pick a tool, learn something new, or play a round. Nothing to install.</p>
      <div class="row"><a class="btn primary lg" href="#/tools">Open Tools</a><a class="btn lg" href="#/games">Open Games</a></div></section>`;
  const input = root.querySelector("#q"), out = root.querySelector("#results");
  const run = () => {
    const r = search(input.value);
    out.innerHTML = input.value.trim() && !r.length
      ? `<li><small>No results for “${esc(input.value.trim())}”.</small></li>`
      : r.map((x) => `<li><a href="${x.href}"><span>${esc(x.title)}</span><small>${x.ready === false ? "Coming soon" : ""}</small></a></li>`).join("");
  };
  input.addEventListener("input", run);
  root.querySelector("#home-search").addEventListener("submit", (e) => {
    e.preventDefault();
    const first = search(input.value)[0];
    if (first) location.hash = first.href;
  });
}
