import { SECTIONS } from "./registry.js";
import { icon } from "./icons.js";
import { currentTheme, applyTheme } from "./store.js";
import { home } from "./pages/home.js";
import { section } from "./pages/section.js";
import { profile } from "./pages/profile.js";
import { wordCounter } from "./tools/word-counter.js";

const view = document.getElementById("view");
const link = (s) => `<a href="${s.href}" data-id="${s.id}">${icon(s.icon)}<span>${s.title}</span></a>`;
document.getElementById("nav-side").innerHTML = SECTIONS.map(link).join("");
document.getElementById("nav-bottom").innerHTML = SECTIONS.map(link).join("");
document.getElementById("btn-search").innerHTML = icon("search");

const themeBtn = document.getElementById("btn-theme");
const paintTheme = () => { const d = currentTheme() === "dark"; themeBtn.innerHTML = icon(d ? "sun" : "moon"); themeBtn.setAttribute("aria-label", d ? "Switch to light theme" : "Switch to dark theme"); };
themeBtn.addEventListener("click", () => { applyTheme(currentTheme() === "dark" ? "light" : "dark"); paintTheme(); });
window.addEventListener("aio:theme", paintTheme);
paintTheme();

const TOOLS = { "word-counter": wordCounter };
function route() {
  const [, a = "", b = ""] = (location.hash.replace(/^#/, "") || "/").split("/");
  let active = "home", title = "AIO — All In One";
  if (a === "" ) home(view);
  else if (a === "search") { home(view); view.querySelector("#q")?.focus(); }
  else if (a === "tools" && TOOLS[b]) { TOOLS[b](view); active = "tools"; title = "Word & character counter · AIO"; }
  else if (a === "profile") { profile(view); active = "profile"; title = "Profile · AIO"; }
  else if (["ai", "tools", "learn", "creative"].includes(a)) { section(view, a); active = a === "creative" ? "home" : a; title = `${a[0].toUpperCase() + a.slice(1)} · AIO`; }
  else { view.innerHTML = `<div class="hero"><h1>Page not found</h1><p>That page doesn't exist. <a href="#/" style="color:var(--accent-text)">Go home</a>.</p></div>`; }
  document.title = title;
  document.querySelectorAll(".nav a, .bottom a").forEach((el) => el.toggleAttribute("aria-current", false) || (el.dataset.id === active && el.setAttribute("aria-current", "page")));
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
route();
