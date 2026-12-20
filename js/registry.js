/* Single source of truth for sections and items. */
export const SECTIONS = [
  { id: "home", title: "Home", icon: "home", href: "#/" },
  { id: "ai", title: "AI", icon: "ai", href: "#/ai", blurb: "One AI assistant for questions, writing, translation, code, learning, PDFs and images, plus a library of ready-made prompts." },
  { id: "tools", title: "Tools", icon: "tools", href: "#/tools", blurb: "Three focused tools: make QR codes, remove image backgrounds and get coding help." },
  { id: "learn", title: "Learn", icon: "learn", href: "#/learn", blurb: "Curated free learning resources, by topic." },
  { id: "games", title: "Games", icon: "games", href: "#/games", blurb: "Five small browser games for a quick break. Scores stay on your device." },
  { id: "profile", title: "Profile", icon: "profile", href: "#/profile", blurb: "Theme, saved items and privacy. Stored only on your device." }
];
export const CREATIVE = { id: "creative", title: "Creative", icon: "creative", href: "#/creative", blurb: "Design, type, colour, photo and video resources." };

export const TOOL_CATS = ["Create", "Developer"];
const T = (id, title, desc, keys, featured = false, cat = "Text", icon = "text") => ({ id, section: "tools", title, desc, href: `#/tools/${id}`, ready: true, featured, added: "2026-12-17", keys, cat, icon });
export const ITEMS = [
  T("qr", "QR Code Generator", "Turn text or a link into a QR code and download it as a PNG.", "qr code generate link url png download", true, "Create", "qr"),
  T("bg-remover", "Image Background Remover", "Cut the background out of a photo and download a transparent PNG. Best for people.", "background remover remove transparent png cutout image photo", true, "Create", "brush"),
  T("coding-helper", "Coding Helper", "Generate, explain and debug code with real AI. Free on your device or with your own key.", "code coding generate explain debug programming ai", true, "Developer", "braces"),
  { id: "assistant", section: "ai", title: "Universal AI Assistant", desc: "Ask questions, write, translate, debug code, learn, analyze PDFs and understand images in one chat.", href: "#/ai/assistant", ready: true, added: "2026-12-20", keys: "ai assistant chat chatgpt gemini ask write translate code debug learn pdf image", icon: "ai", tag: "Real AI" },
  { id: "prompts", section: "ai", title: "Prompt library", desc: "Searchable, copy-ready prompts by category.", href: "#/ai/prompts", ready: true, added: "2026-12-17", keys: "prompts chatgpt templates library", icon: "chat", tag: "Works offline" },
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
