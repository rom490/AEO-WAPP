/* Single source of truth for sections and items. */
export const SECTIONS = [
  { id: "home", title: "Home", icon: "home", href: "#/" },
  { id: "ai", title: "AI", icon: "ai", href: "#/ai", blurb: "Offline text helpers and a prompt library. AIO has no live AI model." },
  { id: "tools", title: "Tools", icon: "tools", href: "#/tools", blurb: "Small, fast utilities that run entirely in your browser." },
  { id: "learn", title: "Learn", icon: "learn", href: "#/learn", blurb: "Curated free learning resources, by topic." },
  { id: "profile", title: "Profile", icon: "profile", href: "#/profile", blurb: "Theme, saved items and privacy. Stored only on your device." }
];
export const CREATIVE = { id: "creative", title: "Creative", icon: "creative", href: "#/creative", blurb: "Design, type, colour, photo and video resources." };

const T = (id, title, desc, keys, featured = false) => ({ id, section: "tools", title, desc, href: `#/tools/${id}`, ready: true, featured, added: "2026-12-17", keys });
export const ITEMS = [
  T("word-counter", "Word & character counter", "Words, characters, sentences, paragraphs and reading time.", "count words characters letters sentences reading time", true),
  T("case-converter", "Case converter", "UPPER, lower, Title, camelCase, snake_case and kebab-case.", "uppercase lowercase title camel snake kebab", true),
  T("json", "JSON formatter & validator", "Validate, pretty-print and minify JSON.", "json format validate minify prettify", true),
  T("qr", "QR code generator", "Turn text or a link into a QR code and download it as PNG.", "qr code generate link url png", true),
  T("password", "Password generator", "Strong random passwords using browser cryptography.", "password random secure generate"),
  T("units", "Unit converter", "Length, weight, temperature and data units.", "convert units length weight temperature data bytes"),
  T("formatter", "Text formatter", "Trim, remove extra spaces, remove duplicate lines and sort.", "format text trim spaces duplicate lines sort"),
  { id: "prompts", section: "ai", title: "Prompt library", desc: "Searchable, copy-ready prompts by category.", href: "#/ai/prompts", ready: true, added: "2026-12-17", keys: "prompts chatgpt templates library" },
  { id: "summarizer", section: "ai", title: "Text summarizer", desc: "Offline extractive summary: picks key sentences, writes nothing new.", href: "#/ai/summarizer", ready: true, added: "2026-12-17", keys: "summary summarize text shorten" },
  { id: "cleanup", section: "ai", title: "Text cleanup", desc: "Fix spacing, quotes, line breaks and hidden characters.", href: "#/ai/cleanup", ready: true, added: "2026-12-17", keys: "clean cleanup spaces quotes line breaks whitespace html" }
];
export const LEARN_CATS = [["programming", "Programming"], ["cybersecurity", "Cybersecurity"], ["web-development", "Web Development"], ["cloud", "Cloud Computing"], ["creative-skills", "Creative Skills"], ["technology", "Technology"]];
export const CREATIVE_CATS = [["graphic-design", "Graphic Design"], ["typography", "Typography"], ["colour", "Colour Theory"], ["photography", "Photography"], ["video-editing", "Video Editing"], ["free-resources", "Free Creative Resources"]];
const EXTRA = [
  ...LEARN_CATS.map(([id, title]) => ({ title: `Learn: ${title}`, desc: "Learning resources", href: `#/learn/${id}`, keys: title })),
  ...CREATIVE_CATS.map(([id, title]) => ({ title: `Creative: ${title}`, desc: "Creative resources", href: `#/creative/${id}`, keys: title }))
];
export const search = (q) => {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const all = [...SECTIONS.filter((x) => x.id !== "home"), CREATIVE, ...ITEMS, ...EXTRA];
  return all.filter((x) => `${x.title} ${x.desc || x.blurb || ""} ${x.keys || ""}`.toLowerCase().includes(s)).slice(0, 8);
};
