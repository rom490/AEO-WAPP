/* Local-only preferences. Nothing leaves the device. */
const get = (k, d) => { try { const v = localStorage.getItem("aio." + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem("aio." + k, JSON.stringify(v)); } catch { /* storage blocked */ } };
export const store = { get, set };
export function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "dark" ? "#0a0a0d" : "#f1eee7");
  try { localStorage.setItem("aio.theme", t); } catch { /* ignore */ }
}
export const currentTheme = () => document.documentElement.dataset.theme === "light" ? "light" : "dark";
