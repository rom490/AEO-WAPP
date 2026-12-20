/* Where prompts come from: Supabase (read-only REST) with an automatic offline fallback.

   loadPrompts() always resolves to:
     { source: "supabase" | "offline", prompts: [...],
       empty?: true,                 // live database answered but has no prompts
       reason?: string, message?: string }  // why the offline copy is being shown
*/
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, REQUEST_TIMEOUT_MS } from "./config.js?v=20261220b";

const FALLBACK_URL = "data/fallback-prompts.json";
const SELECT = "id,title,category,prompt_text,description";

export class PromptsError extends Error {
  constructor(kind, message) { super(message); this.kind = kind; }
}

const isPlaceholder = (v) => !v || /^PASTE_|HERE$/.test(String(v).trim());
export const isConfigured = (url = SUPABASE_URL, key = SUPABASE_PUBLISHABLE_KEY) => !isPlaceholder(url) && !isPlaceholder(key);

/* Refuse keys that bypass Row Level Security. */
export function keyProblem(key) {
  if (/^sb_secret_/i.test(key)) return "A Supabase secret key was found in js/config.js. Use the publishable key instead.";
  const parts = String(key).split(".");
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
      if (payload.role === "service_role") return "A service_role key was found in js/config.js. Use the publishable (anon) key instead.";
    } catch { /* not a decodable JWT: fine */ }
  }
  return null;
}

export function endpoint(url) {
  const base = String(url).trim().replace(/\/+$/, "");
  const ok = /^https:\/\//i.test(base) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(base);
  if (!ok) throw new PromptsError("config", "The Supabase URL must start with https://");
  return `${base}/rest/v1/prompts?select=${SELECT}`;
}

/* Keep only well-formed rows; never invent data. */
export function normalise(rows) {
  if (!Array.isArray(rows)) throw new PromptsError("invalid", "The database returned data in an unexpected format.");
  const good = rows
    .filter((r) => r && typeof r === "object" && r.id != null && typeof r.title === "string" && r.title.trim() && typeof r.prompt_text === "string" && r.prompt_text.trim())
    .map((r) => ({
      id: String(r.id), title: r.title.trim(), prompt_text: r.prompt_text,
      category: typeof r.category === "string" && r.category.trim() ? r.category.trim() : "General",
      description: typeof r.description === "string" ? r.description : ""
    }));
  if (rows.length && !good.length) throw new PromptsError("invalid", "The database returned data in an unexpected format.");
  return good.sort((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title));
}

export async function fetchLive({ url = SUPABASE_URL, key = SUPABASE_PUBLISHABLE_KEY, timeoutMs = REQUEST_TIMEOUT_MS } = {}) {
  if (!isConfigured(url, key)) throw new PromptsError("not-configured", "The online prompt database isn't connected yet.");
  const bad = keyProblem(key);
  if (bad) throw new PromptsError("config", bad);
  const target = endpoint(url);
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(target, { method: "GET", headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: "application/json" }, signal: ctl.signal });
  } catch (e) {
    clearTimeout(timer);
    if (e.name === "AbortError") throw new PromptsError("timeout", "The database took too long to respond.");
    throw new PromptsError("network", "Couldn't reach the database. Check your connection.");
  }
  try {
    if (res.status === 401 || res.status === 403) throw new PromptsError("auth", "The database rejected the saved key. Check js/config.js.");
    if (res.status === 404) throw new PromptsError("missing", "The prompts table was not found in the database.");
    if (!res.ok) throw new PromptsError("http", `The database returned an error (HTTP ${res.status}).`);
    let json;
    try { json = await res.json(); } catch { throw new PromptsError("invalid", "The database returned data in an unexpected format."); }
    return normalise(json);
  } finally { clearTimeout(timer); }
}

export async function loadFallback() {
  const res = await fetch(FALLBACK_URL);
  if (!res.ok) throw new Error(`Could not load the offline prompts (HTTP ${res.status}).`);
  const prompts = await res.json();
  if (!Array.isArray(prompts)) throw new Error("The offline prompts file is not valid.");
  return prompts;
}

export async function loadPrompts(opts) {
  try {
    const live = await fetchLive(opts);
    return { source: "supabase", prompts: live, empty: live.length === 0 };
  } catch (e) {
    if (e.kind !== "not-configured") console.warn("[AIO] Live prompts unavailable, using the offline copy:", e.kind || "error", e.message);
    return { source: "offline", prompts: await loadFallback(), reason: e.kind || "error", message: e.message };
  }
}
