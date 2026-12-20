import { loadPrompts, loadFallback } from "../prompts-source.js?v=20261220d";
import { esc } from "../util.js?v=20261220d";
import { crumbs, saveBtn, copyWithToast } from "../ui.js?v=20261220d";

export async function promptsPage(root) {
  root.innerHTML = `${crumbs({ label: "Home", href: "#/" }, { label: "AI", href: "#/ai" }, "Prompt library")}
    <header class="hero"><span class="eyebrow">AI / Library</span><h1>Prompt <span class="it">library</span></h1><p>Ready-to-use prompts for any AI chat tool. Replace the [BRACKETS] with your details, then copy.</p></header>
    <div class="notice info" id="note"><p>Prompts are text you copy into another tool. AIO itself does not run an AI model.</p></div>
    <aside class="tips"><p><b>Tips for great results:</b> 1) Replace every [BRACKET] with real details. 2) Say who the AI should act as and who the answer is for. 3) Ask for the format you want (steps, table, short summary). 4) If the answer is off, reply with what to change instead of starting over.</p></div>
    <div id="body" class="pad-t"><p class="sr">Loading prompts…</p><div class="skeleton" aria-hidden="true"></div><div class="skeleton" aria-hidden="true"></div><div class="skeleton" aria-hidden="true"></div></div>`;
  const body = root.querySelector("#body");
  let data;
  const stale = () => !body.isConnected || root.querySelector("#body") !== body; // user navigated away while loading
  try { data = await loadPrompts(); }
  catch (e) {
    if (stale()) return;
    body.innerHTML = `<div class="msg err">Could not load prompts. ${esc(e.message)}</div><p class="pad-t"><button class="btn" id="retry" type="button">Try again</button></p>`;
    body.querySelector("#retry").addEventListener("click", () => promptsPage(root)); return;
  }
  if (stale()) return;
  const status = root.querySelector("#note");
  const again = `<button type="button" class="btn" id="again">Try live again</button>`;
  if (data.source === "supabase" && data.empty) {
    status.insertAdjacentHTML("beforeend", `<p><b>Connected to the online library, but it has no prompts yet.</b></p>`);
    body.innerHTML = `<div class="notice"><p>Nothing to show here yet. Prompts you add to the database will appear automatically.</p>
      <div class="row pad-t"><button type="button" class="btn primary" id="useoffline">Show the built-in prompts instead</button>${again}</div></div>`;
    body.querySelector("#again").addEventListener("click", () => promptsPage(root));
    body.querySelector("#useoffline").addEventListener("click", async () => {
      try { await showList({ source: "offline", prompts: await loadFallback(), reason: "empty", message: "The online library is empty." }); }
      catch (e) { body.innerHTML = `<div class="msg err">Could not load prompts. ${esc(e.message)}</div>`; }
    });
    return;
  }
  await showList(data);

  async function showList(data) {
  status.querySelectorAll("[data-status]").forEach((n) => n.remove());
  status.insertAdjacentHTML("beforeend", data.source === "supabase"
    ? `<p data-status="live"><b>● Live from Supabase</b> · ${data.prompts.length} prompt${data.prompts.length === 1 ? "" : "s"} from the online library.</p>`
    : `<p data-status="offline"><b>Offline copy</b> · ${esc(data.message || "Showing the built-in prompts.")} ${data.reason && data.reason !== "not-configured" ? again : ""}</p>`);
  status.querySelector("#again")?.addEventListener("click", () => promptsPage(root));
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
}
