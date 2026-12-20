// Generates the crawlable landing pages (ai/, tools/, learn/, games/, creative/, tools/<tool>/) and sitemap.xml
// from the project's own data. Run:  node scripts/build-seo.mjs
// Why: the app uses #hash routes, which search engines treat as ONE URL. Each landing page below is a real, static URL
// with its own title/description/canonical and real content, plus a button that opens the matching app route.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { SECTIONS, ITEMS } from "../js/registry.js";
const SITE = "https://rom490.github.io/AEO-WAPP/", BASE = "/AEO-WAPP/", DATE = "2026-12-20";
const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url)));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const prompts = read("fallback-prompts.json"), learn = read("learn.json").categories, creative = read("creative.json").categories;
const sec = Object.fromEntries(SECTIONS.map((s) => [s.id, s]));
const tool = Object.fromEntries(ITEMS.filter((i) => i.section === "tools").map((i) => [i.id, i]));
const games = ITEMS.filter((i) => i.section === "games");
const li = (a, b) => `<li><b>${a}</b> ${b ? `— ${esc(b)}` : ""}</li>`;
const ext = (u) => `target="_blank" rel="noopener noreferrer"`;

const pages = [
  { path: "ai/", title: "AI Prompt Library: Copy-Ready Prompts | AIO", h1: "AI prompt library", app: "#/ai/prompts", cta: "Open the Prompt Library",
    desc: "Free, copy-ready AI prompts for writing, coding, study, business, creative work and productivity. Fill in the brackets and paste into any AI chat.",
    body: `<p>${prompts.length} ready-made prompts you can paste into ChatGPT, Gemini, Claude or any other AI chat. Each prompt has [BRACKETS] to fill in with your own details, so the AI gets the context it needs to give a useful answer. AIO does not run an AI model itself; it only gives you the prompts.</p>
      ${[...new Set(prompts.map((p) => p.category))].map((c) => `<h2>${esc(c)} prompts</h2><ul>${prompts.filter((p) => p.category === c).map((p) => li(esc(p.title), p.description)).join("")}</ul>`).join("")}
      <h2>Tips for better AI answers</h2><ul><li>Replace every [BRACKET] with real details.</li><li>Say who the AI should act as and who the answer is for.</li><li>Ask for the format you want, such as steps, a table or a short summary.</li><li>If the answer is off, reply with what to change instead of starting over.</li></ul>` },
  { path: "tools/", title: "Free Online Tools: QR Code, Background Remover | AIO", h1: "Free online tools", app: "#/tools", cta: "Open the Tools",
    desc: "Three free browser tools: a QR code generator, an image background remover and a coding prompt helper. No sign-up, nothing uploaded to a server.",
    body: `<p>AIO has three focused tools. They run in your browser, need no account and are free to use.</p><ul>${["qr", "bg-remover", "coding-helper"].map((id) => `<li><a href="${BASE}tools/${id}/"><b>${esc(tool[id].title)}</b></a> — ${esc(tool[id].desc)}</li>`).join("")}</ul>` },
  { path: "tools/qr/", title: "Free QR Code Generator (PNG Download) | AIO", h1: "QR code generator", app: "#/tools/qr", cta: "Open the QR Code Generator", tool: "qr", crumb: "tools",
    desc: "Turn any text or link into a QR code and download it as a PNG. Free, no sign-up, generated in your browser.",
    body: `<p>Type or paste a link, a message or any text and get a QR code you can download as a PNG image. The code is generated on your device in your browser, so what you type is not sent to a server.</p><h2>How to use it</h2><ol><li>Open the tool and enter your text or URL.</li><li>The QR code appears.</li><li>Download it as a PNG.</li></ol>` },
  { path: "tools/bg-remover/", title: "Free Image Background Remover (Transparent PNG) | AIO", h1: "Image background remover", app: "#/tools/bg-remover", cta: "Open the Background Remover", tool: "bg-remover", crumb: "tools",
    desc: "Remove the background from a photo and download a transparent PNG. Free, runs in your browser, works best on photos of people.",
    body: `<p>Choose a photo and AIO cuts out the background, then lets you download a transparent PNG. The processing runs in your browser; your photo is not uploaded to a server. The first use downloads a small open-source model (Xenova/modnet, Apache-2.0), which can take a moment.</p><h2>Good to know</h2><ul><li>It works best on photos of people (portrait matting).</li><li>Results on products or objects can be less accurate.</li></ul>` },
  { path: "tools/coding-helper/", title: "Coding Helper: Prompts to Generate, Explain, Debug Code | AIO", h1: "Coding helper", app: "#/tools/coding-helper", cta: "Open the Coding Helper", tool: "coding-helper", crumb: "tools",
    desc: "Build a precise prompt to generate, explain or debug code in your language, then paste it into any AI chat for better answers. Free.",
    body: `<p>Pick generate, explain or debug, choose your programming language, describe your task or paste your code, and AIO writes a clear prompt for you to copy into any AI chat. It does not run an AI model itself.</p>` },
  { path: "learn/", title: "Free Learning Resources: Programming, Security, Web | AIO", h1: "Free learning resources", app: "#/learn", cta: "Open Learn",
    desc: "Hand-picked free courses and resources for programming, cybersecurity, web development, cloud computing and creative skills.",
    body: `<p>A curated list of learning resources by topic. Links go to the original websites; some providers also offer paid options, which are noted where known.</p>${learn.map((c) => `<h2>${esc(c.title)}</h2><p>${esc(c.desc)}</p><ul>${c.items.map((i) => `<li><a href="${esc(i.url)}" ${ext()}><b>${esc(i.title)}</b></a> — ${esc(i.desc)}</li>`).join("")}</ul>`).join("")}` },
  { path: "creative/", title: "Free Design, Photo & Video Resources | AIO", h1: "Creative resources", app: "#/creative", cta: "Open Creative",
    desc: "Curated design, typography, colour, photography and video editing resources and free creative tools.",
    body: `<p>Design, type, colour, photo and video resources, collected in one place. Links go to the original websites; some tools have paid plans, which are noted where known.</p>${creative.map((c) => `<h2>${esc(c.title)}</h2><ul>${c.items.map((i) => `<li><a href="${esc(i.url)}" ${ext()}><b>${esc(i.title)}</b></a> — ${esc(i.desc)}</li>`).join("")}</ul>`).join("")}` },
  { path: "games/", title: "Free Browser Games: 2048, Snake, Memory Match | AIO", h1: "Free browser games", app: "#/games", cta: "Play the Games",
    desc: "Five small free browser games: Tic-Tac-Toe, Memory Match, 2048, Snake and Rock Paper Scissors. No download, scores stay on your device.",
    body: `<p>Five quick games for a break. They run in your browser and your best scores stay on your device.</p><ul>${games.map((g) => `<li><a href="${BASE}${g.href}"><b>${esc(g.title)}</b></a> — ${esc(g.desc)}</li>`).join("")}</ul>` }
];

const CSS = `@font-face{font-family:B;src:url(${BASE}assets/fonts/bricolage-wdth.woff2) format("woff2");font-weight:200 800;font-display:swap}
:root{--bg:#0a0a0d;--fg:#f1eee8;--mu:#a09ea9;--ac:#8b5cf6;--ln:#ffffff22}@media(prefers-color-scheme:light){:root{--bg:#f2efe9;--fg:#14141a;--mu:#5b5964;--ln:#00000022}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
main,header,footer{max-width:820px;margin:0 auto;padding:0 max(18px,env(safe-area-inset-left))}header{display:flex;justify-content:space-between;align-items:center;padding-top:22px;padding-bottom:22px;border-bottom:1px solid var(--ln)}
.b{font:800 1.9rem B,system-ui;letter-spacing:-.04em;color:var(--fg);text-decoration:none}nav a{color:var(--mu);margin-left:14px;text-decoration:none;font-size:.95rem}nav a:hover{color:var(--fg)}
h1{font:800 clamp(2.4rem,9vw,4.4rem)/1 B,system-ui;letter-spacing:-.04em;margin:2.2rem 0 1rem}h2{font:700 1.5rem B,system-ui;margin:2rem 0 .5rem}
a{color:var(--ac)}ul,ol{padding-left:1.2rem}li{margin:.35rem 0}.cta{display:inline-block;background:var(--ac);color:#fff;padding:.9rem 1.5rem;border-radius:999px;text-decoration:none;font-weight:700;margin:.5rem 0 1rem}
.crumb{color:var(--mu);font-size:.9rem;margin-top:1.6rem}footer{color:var(--mu);font-size:.9rem;padding-top:2rem;padding-bottom:3rem;border-top:1px solid var(--ln);margin-top:3rem}`;
const NAV = `<nav aria-label="Sections"><a href="${BASE}ai/">AI</a><a href="${BASE}tools/">Tools</a><a href="${BASE}learn/">Learn</a><a href="${BASE}games/">Games</a><a href="${BASE}creative/">Creative</a></nav>`;
const og = (t, d, u) => `<meta property="og:type" content="website"><meta property="og:site_name" content="AIO"><meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(d)}"><meta property="og:url" content="${u}"><meta property="og:image" content="${SITE}assets/img/og-aio.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="AIO — All In One: AI prompts, tools, learning and games"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(t)}"><meta name="twitter:description" content="${esc(d)}"><meta name="twitter:image" content="${SITE}assets/img/og-aio.png">`;

for (const p of pages) {
  const url = SITE + p.path;
  const crumbs = [["AIO", SITE], ...(p.crumb ? [[sec[p.crumb].title, SITE + p.crumb + "/"]] : []), [p.h1, url]];
  const ld = [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: u })) }];
  if (p.tool) ld.push({ "@context": "https://schema.org", "@type": "WebApplication", name: tool[p.tool].title, url, description: p.desc, applicationCategory: "UtilitiesApplication", operatingSystem: "Any (web browser)", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, isPartOf: { "@id": SITE + "#website" } });
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(p.title)}</title><meta name="description" content="${esc(p.desc)}"><link rel="canonical" href="${url}"><meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#0a0a0d"><link rel="icon" href="${BASE}assets/icons/favicon.svg" type="image/svg+xml">${og(p.title, p.desc, url)}
<script type="application/ld+json">${JSON.stringify(ld)}</script><style>${CSS}</style></head><body>
<header><a class="b" href="${BASE}" aria-label="AIO home">AIO</a>${NAV}</header>
<main>${p.crumb ? `<p class="crumb"><a href="${BASE}${p.crumb}/">${esc(sec[p.crumb].title)}</a> / ${esc(p.h1)}</p>` : ""}<h1>${esc(p.h1)}</h1><p>${esc(p.desc)}</p>
<a class="cta" href="${BASE}${p.app}">${esc(p.cta)} →</a>${p.body}<p><a class="cta" href="${BASE}${p.app}">${esc(p.cta)} →</a></p></main>
<footer><p>AIO (All In One) is free to use, with no ads and no login. Built by <a href="https://rom490.github.io/rom490/" ${ext()}>Om</a>. <a href="${BASE}">Open the full AIO app</a>.</p></footer></body></html>`;
  mkdirSync(new URL(`../${p.path}`, import.meta.url), { recursive: true });
  writeFileSync(new URL(`../${p.path}index.html`, import.meta.url), html);
}
const urls = ["", ...pages.map((p) => p.path)];
writeFileSync(new URL("../sitemap.xml", import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${DATE}</lastmod></url>`).join("\n")}\n</urlset>\n`);
console.log("built", pages.length, "pages +", "sitemap with", urls.length, "urls");
