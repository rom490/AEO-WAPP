/* Single source of truth for sections and items. `ready:false` items are planned for later phases. */
export const SECTIONS = [
  { id: "home", title: "Home", icon: "home", href: "#/" },
  { id: "ai", title: "AI", icon: "ai", href: "#/ai", blurb: "Prompt library and offline text helpers. No live AI model." },
  { id: "tools", title: "Tools", icon: "tools", href: "#/tools", blurb: "Small, fast utilities that run in your browser." },
  { id: "learn", title: "Learn", icon: "learn", href: "#/learn", blurb: "Curated free learning resources, by topic." },
  { id: "profile", title: "Profile", icon: "profile", href: "#/profile", blurb: "Theme, settings and saved items. Stored on your device." }
];
export const CREATIVE = { id: "creative", title: "Creative", icon: "creative", href: "#/creative", blurb: "Design, type, colour, photo and video resources." };

export const ITEMS = [
  { id: "word-counter", section: "tools", title: "Word & character counter", desc: "Words, characters, sentences, paragraphs and reading time.", href: "#/tools/word-counter", ready: true, featured: true, added: "2026-12-17", keys: "count words characters letters sentences reading time" },
  { id: "case-converter", section: "tools", title: "Case converter", desc: "UPPER, lower, Title, camelCase, snake_case and more.", href: "#/tools", ready: false, featured: true, keys: "uppercase lowercase title camel snake kebab" },
  { id: "json", section: "tools", title: "JSON formatter & validator", desc: "Pretty-print, minify and validate JSON.", href: "#/tools", ready: false, featured: true, keys: "json format validate minify" },
  { id: "qr", section: "tools", title: "QR code generator", desc: "Make a QR code from any text or link.", href: "#/tools", ready: false, featured: true, keys: "qr code generate link" },
  { id: "password", section: "tools", title: "Password generator", desc: "Strong passwords using browser cryptography.", href: "#/tools", ready: false, keys: "password random secure" },
  { id: "units", section: "tools", title: "Unit converter", desc: "Length, weight, temperature, data and more.", href: "#/tools", ready: false, keys: "convert units length weight temperature" },
  { id: "formatter", section: "tools", title: "Text formatter", desc: "Trim, dedupe lines, sort and tidy text.", href: "#/tools", ready: false, keys: "format text trim sort lines" },
  { id: "prompts", section: "ai", title: "Prompt library", desc: "Searchable, copy-ready prompts by category.", href: "#/ai", ready: false, keys: "prompts chatgpt templates" },
  { id: "summarizer", section: "ai", title: "Text summarizer", desc: "Offline extractive summaries, no AI model.", href: "#/ai", ready: false, keys: "summary summarize text" }
];

export const search = (q) => {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const all = [...SECTIONS.filter((x) => x.id !== "home"), CREATIVE, ...ITEMS.map((i) => ({ ...i, title: i.title }))];
  return all.filter((x) => `${x.title} ${x.desc || x.blurb || ""} ${x.keys || ""}`.toLowerCase().includes(s)).slice(0, 8);
};
