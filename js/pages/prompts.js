import { loadPrompts } from "../prompts-source.js";
import { esc } from "../util.js";
import { crumbs, saveBtn, copyWithToast } from "../ui.js";

export async function promptsPage(root) {
  root.innerHTML = `${crumbs({ label: "Home", href: "#/" }, { label: "AI", href: "#/ai" }, "Prompt library")}
    <header class="hero"><h1>Prompt library</h1><p>Ready-to-use prompts for any AI chat tool. Replace the [BRACKETS] with your details, then copy.</p></header>
    <div class="notice info" id="note"><p>Prompts are text you copy into another tool. AIO itself does not run an AI model.</p></div>
    <div id="body" class="pad-t"><p>Loading prompts…</p></div>`;
  const body = root.querySelector("#body");
  let data;
  try { data = await loadPrompts(); }
  catch (e) {
    body.innerHTML = `<div class="msg err">Could not load prompts. ${esc(e.message)}</div><p class="pad-t"><button class="btn" id="retry" type="button">Try again</button></p>`;
    body.querySelector("#retry").addEventListener("click", () => promptsPage(root)); return;
  }
  root.querySelector("#note").insertAdjacentHTML("beforeend", `<p>You are seeing the ${esc(data.source)} prompt set. The online prompt database is not connected yet.</p>`);
  const cats = [...new Set(data.prompts.map((p) => p.category))].sort();
  let cat = "All", q = "";
  body.innerHTML = `
    <form class="search" role="search" onsubmit="return false" style="max-width:none"><label class="sr" for="pq">Search prompts</label>
      <input id="pq" type="search" placeholder="Search prompts" autocomplete="off"></form>
    <div class="row pad-t" role="group" aria-label="Categories">${["All", ...cats].map((c) => `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="${c === "All"}">${esc(c)}</button>`).join("")}</div>
    <p class="pad-t" id="count" aria-live="polite" style="font-size:.9rem"></p>
    <div class="stack pad-t" id="list"></div>`;
  const list = body.querySelector("#list");
  const draw = () => {
    const s = q.trim().toLowerCase();
    const rows = data.prompts.filter((p) => (cat === "All" || p.category === cat) && (!s || `${p.title} ${p.description} ${p.prompt_text} ${p.category}`.toLowerCase().includes(s)));
    body.querySelector("#count").textContent = `${rows.length} prompt${rows.length === 1 ? "" : "s"}`;
    list.innerHTML = rows.length ? rows.map((p) => `
      <article class="item"><div class="meta"><span class="badge live">${esc(p.category)}</span></div>
        <h3>${esc(p.title)}</h3><p>${esc(p.description || "")}</p>
        <pre class="ptext" data-t>${esc(p.prompt_text)}</pre>
        <div class="row"><button type="button" class="btn primary" data-copy="${esc(p.id)}">Copy prompt</button>
        <button type="button" class="btn" data-more>Show full</button>
        ${saveBtn({ id: "prompt:" + p.id, title: p.title, href: "#/ai/prompts", kind: "Prompt", text: p.prompt_text })}</div></article>`).join("")
      : `<div class="notice"><p>No prompts match your search.</p></div>`;
  };
  body.addEventListener("input", (e) => { if (e.target.id === "pq") { q = e.target.value; draw(); } });
  body.addEventListener("click", (e) => {
    const c = e.target.closest("[data-cat]"); if (c) { cat = c.dataset.cat; body.querySelectorAll("[data-cat]").forEach((b) => b.setAttribute("aria-pressed", b === c)); draw(); return; }
    const cp = e.target.closest("[data-copy]"); if (cp) { copyWithToast(data.prompts.find((p) => p.id === cp.dataset.copy)?.prompt_text || ""); return; }
    const mo = e.target.closest("[data-more]"); if (mo) { const t = mo.closest(".item").querySelector("[data-t]"); const o = t.classList.toggle("open"); mo.textContent = o ? "Show less" : "Show full"; }
  });
  draw();
}
