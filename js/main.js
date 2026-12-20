import { SECTIONS, ITEMS, CREATIVE } from "./registry.js?v=20261220e";
import { icon } from "./icons.js?v=20261220e";
import { currentTheme, applyTheme } from "./store.js?v=20261220e";
import { home } from "./pages/home.js?v=20261220e";
import { section } from "./pages/section.js?v=20261220e";
import { profile } from "./pages/profile.js?v=20261220e";
import { hubPage } from "./pages/hub.js?v=20261220e";
import { promptsPage } from "./pages/prompts.js?v=20261220e";
import { qrTool } from "./tools/qr.js?v=20261220e";
import { bgRemover } from "./tools/bg-remover.js?v=20261220e";
import { codingHelper } from "./tools/coding-helper.js?v=20261220e";
import { gamesPage } from "./pages/games.js?v=20261220e";
import { tictactoe } from "./games/tictactoe.js?v=20261220e";
import { memory } from "./games/memory.js?v=20261220e";
import { g2048 } from "./games/g2048.js?v=20261220e";
import { snake } from "./games/snake.js?v=20261220e";
import { rps } from "./games/rps.js?v=20261220e";
import { runLeave } from "./ui.js?v=20261220e";
import { motion } from "./motion.js?v=20261220e";
import { intro } from "./intro.js?v=20261220e";

const view = document.getElementById("view");
const link = (s) => `<a href="${s.href}" data-id="${s.id}">${icon(s.icon)}<span>${s.title}</span></a>`;
const num = (i) => String(i).padStart(2, "0");
document.getElementById("nav-side").innerHTML = SECTIONS.map((s, i) => `<a href="${s.href}" data-id="${s.id}"><span class="n">${num(i)}</span><span>${s.title}</span></a>`).join("");
document.getElementById("nav-bottom").innerHTML = SECTIONS.map(link).join("");
document.getElementById("menu-links").innerHTML = [...SECTIONS, { id: "creative", title: "Creative", href: "#/creative" }].map((s, i) => `<a href="${s.href}" data-id="${s.id}"><small>${num(i)}</small>${s.title}</a>`).join("");
document.getElementById("btn-search").innerHTML = icon("search") + '<span class="lbl">Search</span>';
/* index menu */
const menu = document.getElementById("menu"), menuBtn = document.getElementById("btn-menu");
let menuT;
const setMenu = (open) => {
  clearTimeout(menuT);
  menuBtn.setAttribute("aria-expanded", String(open));
  if (open) { menu.hidden = false; requestAnimationFrame(() => document.body.classList.add("menu-open")); menu.querySelector("a")?.focus({ preventScroll: true }); }
  else { document.body.classList.remove("menu-open"); menuT = setTimeout(() => { menu.hidden = true; }, 480); }
};
menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") { setMenu(false); menuBtn.focus(); } });

const themeBtn = document.getElementById("btn-theme");
const paintTheme = () => { const d = currentTheme() === "dark"; themeBtn.innerHTML = icon(d ? "sun" : "moon"); themeBtn.setAttribute("aria-label", d ? "Switch to light theme" : "Switch to dark theme"); };
themeBtn.addEventListener("click", () => { applyTheme(currentTheme() === "dark" ? "light" : "dark"); paintTheme(); });
window.addEventListener("aio:theme", paintTheme);
paintTheme();

const HOME_DESC = (document.querySelector('meta[name="description"]') || {}).content || "";
const TOOLS = { qr: qrTool, "bg-remover": bgRemover, "coding-helper": codingHelper };
const AI = { prompts: promptsPage };
const MOVED = new Set(["word-counter", "case-converter", "json", "password", "units", "formatter", "summarizer", "cleanup", "assistant"]);
const GAMES = { tictactoe, memory, "2048": g2048, snake, rps };
const titleOf = (id) => ITEMS.find((i) => i.id === id)?.title;
const NOT_FOUND = `<div class="hero"><h1>Page not found</h1><p>That page doesn't exist. <a class="ext" href="#/">Go home</a>.</p></div>`;

let booted = false;
async function route() {
  const [, a = "", b = ""] = (location.hash.replace(/^#/, "") || "/").split("/");
  runLeave();
  if (document.body.classList.contains("menu-open")) setMenu(false);
  let active = "home", title = "AIO — All In One";
  try {
    if (a === "") home(view);
    else if (a === "search") { home(view); view.querySelector("#q")?.focus(); }
    else if (a === "tools" && !b) { section(view, "tools"); active = "tools"; title = "Tools · AIO"; }
    else if ((a === "tools" || a === "ai") && MOVED.has(b)) { location.replace(a === "tools" ? "#/tools" : "#/ai"); return; }
    else if (a === "tools" && TOOLS[b]) { TOOLS[b](view); active = "tools"; title = `${titleOf(b)} · AIO`; }
    else if (a === "ai" && !b) { section(view, "ai"); active = "ai"; title = "AI · AIO"; }
    else if (a === "ai" && AI[b]) { await AI[b](view); active = "ai"; title = `${titleOf(b)} · AIO`; }
    else if (a === "learn" || a === "creative") { await hubPage(view, a, b); active = a === "learn" ? "learn" : "home"; title = `${a === "learn" ? "Learn" : "Creative"} · AIO`; }
    else if (a === "games" && !b) { gamesPage(view); active = "games"; title = "Games · AIO"; }
    else if (a === "games" && GAMES[b]) { GAMES[b](view); active = "games"; title = `${titleOf(b)} · AIO`; }
    else if (a === "profile") { profile(view); active = "profile"; title = "Profile · AIO"; }
    else view.innerHTML = NOT_FOUND;
  } catch (err) {
    console.error(err);
    view.innerHTML = `<div class="hero"><h1>Something went wrong</h1><p>This page failed to load. <a class="ext" href="#/">Go home</a>.</p></div>`;
  }
  document.title = title;
  { const md = document.querySelector('meta[name="description"]'); const sd = SECTIONS.find((x) => x.id === active); if (md) md.content = (a === "creative" ? CREATIVE.blurb : (sd && sd.blurb)) || HOME_DESC; }
  const prevSec = document.body.dataset.sec;
  document.body.dataset.sec = a === "creative" ? "learn" : active;
  if (booted && !matchMedia("(prefers-reduced-motion: reduce)").matches) { const c = document.getElementById("curtain"); document.getElementById("curtain-label").textContent = (SECTIONS.find((x) => x.id === active) || {}).title || "AIO"; c.classList.remove("go"); void c.offsetWidth; c.classList.add("go"); }
  booted = true;
  document.querySelectorAll(".nav a, .bottom a").forEach((el) => { el.removeAttribute("aria-current"); if (el.dataset.id === active) el.setAttribute("aria-current", "page"); });
  window.scrollTo(0, 0);
  view.classList.remove("enter"); void view.offsetWidth; view.classList.add("enter");
  initReveal(view);
}
/* scroll-in animation: elements with .reveal fade up once. Without IntersectionObserver or with reduced motion they just show. */
function initReveal(root) {
  const els = [...root.querySelectorAll(".reveal")];
  if (!els.length) return;
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) { els.forEach((e) => e.classList.add("in")); return; }
  document.documentElement.classList.add("rv");
  const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  els.forEach((e) => io.observe(e));
}
window.addEventListener("hashchange", route);
route();
motion(view);
intro();
