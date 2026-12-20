import { currentTheme, applyTheme, store } from "../store.js?v=20261220b";
import { esc } from "../util.js?v=20261220b";
import { crumbs, saved, toast, copyWithToast } from "../ui.js?v=20261220b";

const GROUPS = [
  ["Prompts", (x) => x.kind === "Prompt"],
  ["Resources", (x) => x.kind === "Learn" || x.kind === "Creative"],
  ["Tools and games", (x) => x.kind === "Tool" || x.kind === "Game"],
  ["Other", (x) => !["Prompt", "Learn", "Creative", "Tool", "Game"].includes(x.kind)]
];
const row = (x) => `<li><div class="item" style="padding:.8rem 1rem"><div class="row spread"><span><b>${esc(x.title)}</b> <span class="dom">· ${esc(x.kind || "")}</span></span>
  <span class="row">${x.kind === "Prompt" && x.text ? `<button type="button" class="btn" data-copysaved="${esc(x.id)}">Copy</button>` : ""}${x.url ? `<a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Open ↗</a>` : `<a class="btn" href="${esc(x.href || "#/")}">Open</a>`}<button type="button" class="btn" data-rm="${esc(x.id)}">Remove</button></span></div></div></li>`;
const scores = () => {
  const g = (k, d) => store.get("game." + k, d);
  const t = g("ttt.score", { x: 0, o: 0, d: 0 }), r = g("rps.score", { w: 0, l: 0, d: 0, bestStreak: 0 });
  return [["Tic-Tac-Toe", `X ${t.x} · O ${t.o} · Draws ${t.d}`], ["Memory Match", g("memory.best", null) ? `Best ${g("memory.best", null)} moves` : "No best yet"], ["2048", `Best ${g("2048.best", 0)}`], ["Snake", `Best ${g("snake.best", 0)}`], ["Rock Paper Scissors", `Won ${r.w} · Lost ${r.l} · Draws ${r.d}`]];
};
export function profile(root) {
  const draw = () => {
    const items = saved.list(), name = store.get("name", "");
    root.innerHTML = `${crumbs({ label: "Home", href: "#/" }, "Profile")}
      <header class="mega prof-head"><div class="meta"><span><b>●</b> You</span><span>saved on this device only</span></div><h1>${name ? `Hi, <span class="it">${esc(name)}.</span>` : `Just <span class="it">you.</span>`}</h1><p class="lede">No account, no login. Everything here is saved only in this browser.</p></header>
      <div class="stack profile-grid">
        <section class="panel" aria-labelledby="p-theme"><h2 id="p-theme">Theme</h2>
          <div class="row" role="radiogroup" aria-label="Theme">
            <button type="button" class="btn" role="radio" data-t="dark">Dark</button><button type="button" class="btn" role="radio" data-t="light">Light</button></div></section>
        <section class="panel" aria-labelledby="p-name"><h2 id="p-name">Your name (optional)</h2>
          <p>Used only for the greeting on Home. It never leaves this device.</p>
          <div class="row"><label class="sr" for="nm">Your name</label><input class="input" id="nm" maxlength="30" value="${esc(name)}" placeholder="e.g. Om" autocomplete="off"><button type="button" class="btn primary" id="savename">Save name</button></div></section>
        <section class="panel wide" aria-labelledby="p-saved"><h2 id="p-saved">Saved items (${items.length})</h2>
          ${items.length ? GROUPS.map(([label, test]) => { const g = items.filter(test); return g.length ? `<div class="sgroup"><h3>${label} <span class="dom">(${g.length})</span></h3><ul class="results" style="margin:0">${g.map(row).join("")}</ul></div>` : ""; }).join("")
            : `<p>Nothing saved yet. Use the Save button on any tool, prompt, resource or game.</p>`}</section>
        <section class="panel" aria-labelledby="p-scores"><h2 id="p-scores">Game scores</h2>
          <ul class="plain">${scores().map((s) => `<li><b>${esc(s[0])}</b> <span class="dom">${esc(s[1])}</span></li>`).join("")}</ul>
          <div id="score-zone"><button type="button" class="btn" id="resetscores">Reset game scores</button></div></section>
        <section class="panel" aria-labelledby="p-priv"><h2 id="p-priv">Privacy</h2>
          <p>AIO has no accounts, no ads and no analytics. Text you type into the tools is processed in your browser and is never uploaded.</p>
          <p>Your browser stores three small items on this device: your theme, your saved items and your optional name. The Prompt library asks the project's Supabase database for the list of prompts (public data); your text and saved items are never sent. External links go to third-party sites that have their own privacy practices.</p></section>
        <section class="panel" aria-labelledby="p-clear"><h2 id="p-clear">Clear local data</h2>
          <p>Removes your saved items, name and theme choice from this browser.</p>
          <div id="clear-zone"><button type="button" class="btn danger" id="clear">Clear local data…</button></div></section>
      </div>`;
    const sync = () => root.querySelectorAll("[data-t]").forEach((b) => { const on = b.dataset.t === currentTheme(); b.setAttribute("aria-checked", on); b.classList.toggle("primary", on); });
    root.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => { applyTheme(b.dataset.t); window.dispatchEvent(new Event("aio:theme")); sync(); }));
    sync();
    root.querySelector("#savename").addEventListener("click", () => { store.set("name", root.querySelector("#nm").value.trim()); toast("Name saved"); });
    root.querySelectorAll("[data-copysaved]").forEach((b) => b.addEventListener("click", () => copyWithToast(saved.list().find((x) => x.id === b.dataset.copysaved)?.text || "")));
    root.querySelector("#resetscores").addEventListener("click", () => {
      const z = root.querySelector("#score-zone");
      z.innerHTML = `<div class="msg err" role="alert">Reset all game scores on this device?</div><div class="row pad-t"><button type="button" class="btn danger" id="yesscores">Yes, reset</button><button type="button" class="btn" id="noscores">Cancel</button></div>`;
      z.querySelector("#noscores").addEventListener("click", draw);
      z.querySelector("#yesscores").addEventListener("click", () => { try { Object.keys(localStorage).filter((k) => k.startsWith("aio.game.")).forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ } toast("Game scores reset"); draw(); });
    });
    root.querySelectorAll("[data-rm]").forEach((b) => b.addEventListener("click", () => { saved.remove(b.dataset.rm); toast("Removed"); draw(); }));
    root.querySelector("#clear").addEventListener("click", () => {
      root.querySelector("#clear-zone").innerHTML = `<div class="msg err" role="alert">This will delete all saved items and settings on this device. It cannot be undone.</div>
        <div class="row pad-t"><button type="button" class="btn danger" id="yes">Yes, clear everything</button><button type="button" class="btn" id="no">Cancel</button></div>`;
      root.querySelector("#no").addEventListener("click", draw);
      root.querySelector("#yes").addEventListener("click", () => {
        try { Object.keys(localStorage).filter((k) => k.startsWith("aio.")).forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
        applyTheme("dark"); window.dispatchEvent(new Event("aio:theme")); toast("Local data cleared"); draw();
      });
    });
  };
  draw();
}
