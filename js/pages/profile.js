import { currentTheme, applyTheme } from "../store.js";
export function profile(root) {
  root.innerHTML = `
    <p class="crumbs"><a href="#/">Home</a> / Profile</p>
    <header class="hero"><h1>Profile</h1><p>No account needed. Preferences are saved only in this browser.</p></header>
    <div class="panel"><h2>Theme</h2>
      <div role="radiogroup" aria-label="Theme" style="display:flex;gap:.5rem;flex-wrap:wrap">
        <button class="btn" role="radio" data-t="dark">Dark</button><button class="btn" role="radio" data-t="light">Light</button></div></div>
    <div class="notice" style="margin-top:1rem"><p>Saved items, settings and privacy details arrive in the next phase.</p></div>`;
  const sync = () => root.querySelectorAll("[data-t]").forEach((b) => { const on = b.dataset.t === currentTheme(); b.setAttribute("aria-checked", on); b.classList.toggle("primary", on); });
  root.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => { applyTheme(b.dataset.t); window.dispatchEvent(new Event("aio:theme")); sync(); }));
  sync();
}
