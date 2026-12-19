/* Single source of truth for sections and items. */
export const SECTIONS = [
  { id: "home", title: "Home", icon: "home", href: "#/" },
  { id: "ai", title: "AI", icon: "ai", href: "#/ai", blurb: "Offline text helpers and a prompt library. AIO has no live AI model." },
  { id: "tools", title: "Tools", icon: "tools", href: "#/tools", blurb: "Small, fast utilities that run entirely in your browser." },
  { id: "learn", title: "Learn", icon: "learn", href: "#/learn", blurb: "Curated free learning resources, by topic." },
  { id: "games", title: "Games", icon: "games", href: "#/games", blurb: "Five small browser games for a quick break. Scores stay on your device." },
  { id: "profile", title: "Profile", icon: "profile", href: "#/profile", blurb: "Theme, saved items and privacy. Stored only on your device." }
];
export const CREATIVE = { id: "creative", title: "Creative", icon: "creative", href: "#/creative", blurb: "Design, type, colour, photo and video resources." };

export const TOOL_CATS = ["Text", "Developer", "Create", "Security", "Convert"];
const T = (id, title, desc, keys, featured = false, cat = "Text", icon = "text") => ({ id, section: "tools", title, desc, href: `#/tools/${id}`, ready: true, featured, added: "2026-12-17", keys, cat, icon });
export const ITEMS = [
  T("word-counter", "Word & character counter", "Words, characters, sentences, paragraphs and reading time.", "count words characters letters sentences reading time", true, "Text", "count"),
  T("case-converter", "Case converter", "UPPER, lower, Title, camelCase, snake_case and kebab-case.", "uppercase lowercase title camel snake kebab", true, "Text", "case"),
  T("json", "JSON formatter & validator", "Validate, pretty-print and minify JSON.", "json format validate minify prettify", true, "Developer", "braces"),
  T("qr", "QR code generator", "Turn text or a link into a QR code and download it as PNG.", "qr code generate link url png", true, "Create", "qr"),
  T("password", "Password generator", "Strong random passwords using browser cryptography.", "password random secure generate", false, "Security", "key"),
  T("units", "Unit converter", "Length, weight, temperature and data units.", "convert units length weight temperature data bytes", false, "Convert", "ruler"),
  T("formatter", "Text formatter", "Trim, remove extra spaces, remove duplicate lines and sort.", "format text trim spaces duplicate lines sort", false, "Text", "lines"),
  { id: "prompts", section: "ai", title: "Prompt library", desc: "Searchable, copy-ready prompts by category.", href: "#/ai/prompts", ready: true, added: "2026-12-17", keys: "prompts chatgpt templates library", icon: "chat", tag: "Works offline" },
  { id: "summarizer", section: "ai", title: "Text summarizer", desc: "Offline extractive summary: picks key sentences, writes nothing new.", href: "#/ai/summarizer", ready: true, added: "2026-12-17", keys: "summary summarize text shorten", icon: "summary", tag: "Works offline" },
  { id: "cleanup", section: "ai", title: "Text cleanup", desc: "Fix spacing, quotes, line breaks and hidden characters.", href: "#/ai/cleanup", ready: true, added: "2026-12-17", keys: "clean cleanup spaces quotes line breaks whitespace html", icon: "brush", tag: "Works offline" },
  ...[
    ["tictactoe", "Tic-Tac-Toe", "Two players, or beat the computer (easy or medium).", "Classic", "xo tic tac toe noughts crosses"],
    ["memory", "Memory Match", "Flip cards, find the pairs, beat your best move count.", "Puzzle", "memory cards pairs match"],
    ["2048", "2048", "Slide and merge tiles to reach 2048.", "Puzzle", "2048 numbers tiles merge"],
    ["snake", "Snake", "Grow your snake without hitting the wall.", "Arcade", "snake arcade"],
    ["rps", "Rock Paper Scissors", "A quick best-of-forever against the computer.", "Quick", "rock paper scissors rps"]
  ].map(([id, title, desc, cat, keys]) => ({ id, section: "games", title, desc, cat, href: `#/games/${id}`, ready: true, added: "2026-12-19", keys, icon: "games" }))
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
  /* ranking: title matches first */
  return all.filter((x) => `${x.title} ${x.desc || x.blurb || ""} ${x.keys || ""}`.toLowerCase().includes(s)).slice(0, 8);
};
