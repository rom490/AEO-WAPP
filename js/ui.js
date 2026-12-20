import { esc } from "./util.js?v=20261220e";
import { store } from "./store.js?v=20261220e";

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back */ }
  const ta = document.createElement("textarea");
  ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0;top:0";
  document.body.appendChild(ta); ta.select();
  let ok = false; try { ok = document.execCommand("copy"); } catch { ok = false; }
  ta.remove(); return ok;
}
/* cleanup hooks: games register timers / key handlers here; the router runs them on every navigation */
const leaveFns = [];
export const onLeave = (fn) => leaveFns.push(fn);
export const runLeave = () => { while (leaveFns.length) { try { leaveFns.pop()(); } catch { /* ignore */ } } };
let timer;
export function toast(msg) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show"); clearTimeout(timer); timer = setTimeout(() => t.classList.remove("show"), 2000);
}
export async function copyWithToast(text) {
  if (!text) { toast("Nothing to copy"); return false; }
  const ok = await copyText(text);
  toast(ok ? "Copied to clipboard" : "Copy failed. Select the text and copy it manually.");
  return ok;
}

/* ---- saved items (local only) ---- */
export const saved = {
  list: () => { const l = store.get("saved", []); return Array.isArray(l) ? l : []; },
  has: (id) => saved.list().some((x) => x.id === id),
  toggle(item) {
    const l = saved.list(); const i = l.findIndex((x) => x.id === item.id);
    if (i >= 0) l.splice(i, 1); else l.unshift(item);
    store.set("saved", l.slice(0, 200)); return i < 0;
  },
  remove(id) { store.set("saved", saved.list().filter((x) => x.id !== id)); }
};
export const saveBtn = (item) => `<button type="button" class="btn save" data-save="${esc(JSON.stringify(item))}" aria-pressed="${saved.has(item.id)}">${saved.has(item.id) ? "Saved ✓" : "Save"}</button>`;
/* One global listener (installed once) so revisiting pages never stacks handlers. */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-save]"); if (!b) return;
  const on = saved.toggle(JSON.parse(b.dataset.save));
  b.setAttribute("aria-pressed", on); b.textContent = on ? "Saved ✓" : "Save";
  toast(on ? "Saved to your profile" : "Removed from saved");
});
export const crumbs = (...parts) => `<p class="crumbs">${parts.map((p, i) => (p.href ? `<a href="${p.href}">${esc(p.label)}</a>` : esc(p.label || p))).join(" / ")}</p>`;

/* standard tool page frame; returns the body element */
export function toolPage(root, { id, title, desc }) {
  root.innerHTML = `${crumbs({ label: "Home", href: "#/" }, { label: "Tools", href: "#/tools" }, title)}
    <header class="hero"><h1>${esc(title)}</h1><p>${esc(desc)}</p><div>${saveBtn({ id: "tool:" + id, title, href: "#/tools/" + id, kind: "Tool" })}</div></header>
    <div class="panel" id="tool-body"></div>`;
  return root.querySelector("#tool-body");
}
export const bindCopy = (btn, get) => btn.addEventListener("click", () => copyWithToast(get()));
