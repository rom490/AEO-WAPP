import { esc } from "../util.js?v=20261220c";
import { crumbs, saveBtn } from "../ui.js?v=20261220c";
import { icon } from "../icons.js?v=20261220c";

const CFG = {
  learn: { label: "Learn", file: "data/learn.json", icon: "learn", intro: "Free learning resources, grouped by topic. AIO does not host courses or issue certificates.", note: "These are links to third-party sites. Free tiers, prices and certificates are set by each provider and can change, so check the site before you sign up." },
  creative: { label: "Creative", file: "data/creative.json", icon: "creative", intro: "Tools, fonts, colour helpers and royalty-free assets for creative work.", note: "These are links to third-party sites. Licences differ for each asset, so read the licence before you use anything commercially." }
};
const cache = {};
const load = async (k) => {
  if (!cache[k]) { const r = await fetch(CFG[k].file); if (!r.ok) throw new Error(`HTTP ${r.status}`); cache[k] = (await r.json()).categories; }
  return cache[k];
};
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };

export async function hubPage(root, kind, catId) {
  const c = CFG[kind];
  root.innerHTML = `<p>Loading…</p>`;
  let cats;
  try { cats = await load(kind); }
  catch (e) { root.innerHTML = `${crumbs({ label: "Home", href: "#/" }, c.label)}<div class="msg err">Could not load resources (${esc(e.message)}).</div><p class="pad-t"><button class="btn" id="retry" type="button">Try again</button></p>`; root.querySelector("#retry").addEventListener("click", () => hubPage(root, kind, catId)); return; }
  if (!catId) {
    root.innerHTML = `${crumbs({ label: "Home", href: "#/" }, c.label)}
      <header class="mega learn-head"><div class="meta"><span><b>●</b> Library</span><span>${cats.length} topics</span><span>${cats.reduce((n, x) => n + x.items.length, 0)} resources</span></div><h1>${c.label}</h1><p class="lede">${esc(c.intro)}</p></header>
      <div class="lib">${cats.map((x, n) => `<a class="card cat" href="#/${kind}/${x.id}"><span class="num" aria-hidden="true">${n + 1}</span><h3>${esc(x.title)}</h3><p>${esc(x.desc)}</p><span class="card-foot"><span class="badge live">${x.items.length} resources</span><span class="go">Open Topic &rarr;</span></span></a>`).join("")}</div>
      <div class="notice info pad-t"><p>${esc(c.note)}</p></div>`;
    return;
  }
  const cat = cats.find((x) => x.id === catId);
  if (!cat) { root.innerHTML = `${crumbs({ label: "Home", href: "#/" }, { label: c.label, href: `#/${kind}` }, "Not found")}<div class="hero"><h1>Category not found</h1><p><a class="ext" href="#/${kind}">Back to ${c.label}</a></p></div>`; return; }
  root.innerHTML = `${crumbs({ label: "Home", href: "#/" }, { label: c.label, href: `#/${kind}` }, cat.title)}
    <header class="mega learn-head"><div class="meta"><span><b>●</b> ${c.label}</span><span>${cat.items.length} resources</span></div><h1 style="font-size:clamp(3.2rem,15vw,10rem);line-height:.84">${esc(cat.title)}</h1><p class="lede">${esc(cat.desc)}</p></header>
    <div class="notice info"><p>${esc(c.note)}</p></div>
    <div class="shelf">${cat.items.map((i, n) => {
      const links = i.links && i.links.length ? i.links : [{ label: "Visit Website", url: i.url }];
      const multi = links.length > 1;
      const hosts = [...new Set(links.map((l) => host(l.url)))].join(" · ");
      return `
      <article class="item res"><span class="mono-tile" aria-hidden="true">${esc((i.title.match(/[A-Za-z0-9]/) || ["?"])[0].toUpperCase())}</span><div class="res-body"><div class="meta"><span class="badge live">${esc(i.kind)}</span><span class="dom">${esc(hosts)} · external link${multi ? "s" : ""}</span></div>
        <h3>${esc(i.title)}</h3><p>${esc(i.desc)}</p>
        <div class="row">${links.map((l, n) => `<a class="btn${n === 0 ? " primary" : ""}" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${multi ? esc(l.label) : "Visit Website"} <span aria-hidden="true">↗</span><span class="sr"> (opens in a new tab)</span></a>`).join("")}
        ${saveBtn({ id: "res:" + i.url, title: i.title, url: i.url, kind: c.label })}</div></div></article>`;
    }).join("")}</div>`;
}
