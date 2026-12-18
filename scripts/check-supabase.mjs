// Read-only connectivity check for the live prompt library (uses the same code as the app).
// Run locally:  node scripts/check-supabase.mjs   (Node 18+)
import { readFileSync } from "node:fs";
import { fetchLive, isConfigured } from "../js/prompts-source.js";
if (!isConfigured()) { console.log("FAIL js/config.js still has placeholders"); process.exit(1); }
try {
  const rows = await fetchLive({ timeoutMs: 15000 });
  const cats = [...new Set(rows.map((r) => r.category))];
  console.log(`OK   Supabase reachable, credentials accepted, RLS read path works.`);
  console.log(`     ${rows.length} prompt(s), ${cats.length} categor${cats.length === 1 ? "y" : "ies"}${cats.length ? ": " + cats.join(", ") : ""}`);
  const exp = JSON.parse(readFileSync(new URL("../data/fallback-prompts.json", import.meta.url), "utf8"));
  const live = new Map(rows.map((r) => [r.title, r]));
  const bad = exp.filter((p) => { const r = live.get(p.title); return !r || r.prompt_text !== p.prompt_text || r.category !== p.category; });
  console.log(`     matches the ${exp.length} starter prompts in data/fallback-prompts.json: ${bad.length ? "NO (" + bad.map((p) => p.title).join(", ") + ")" : "yes, all identical"}`);
  if (rows.length && (rows.length !== exp.length || bad.length)) console.log("NOTE live table differs from the starter set (fine if you edited it on purpose).");
  if (!rows.length) console.log("NOTE the table is empty. The app will show 'connected, no prompts yet'. Run supabase/seed-prompts.sql to add starter prompts.");
} catch (e) { console.log(`FAIL ${e.kind || "error"}: ${e.message}`); process.exit(1); }
