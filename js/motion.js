/* Motion layer: scroll reveals, card tilt + glow, scroll progress, magnetic buttons, ambient glow, count-ups.
   Purely visual; everything is off when the visitor prefers reduced motion. */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const SEL = ".card, .slab, .item, .chapter, .chapters > a, .notice, .mega, header.hero, .game, .tile, .row.cta a, .cta a, h2, .h-meta, .h-say, .h-side > *, .h-label";

export function motion(view) {
  if (reduce) return;
  document.body.classList.add("fx");
  // ambient glow + progress bar
  const glow = document.createElement("div"); glow.className = "fx-glow"; glow.setAttribute("aria-hidden", "true");
  const bar = document.createElement("div"); bar.className = "fx-bar"; bar.setAttribute("aria-hidden", "true");
  document.body.append(glow, bar);
  const onScroll = () => { const h = document.documentElement; const m = h.scrollHeight - h.clientHeight; bar.style.transform = `scaleX(${m > 0 ? h.scrollTop / m : 0})`; };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  if (fine) addEventListener("pointermove", (e) => { glow.style.transform = `translate(${e.clientX - 260}px,${e.clientY - 260}px)`; glow.style.opacity = "1"; }, { passive: true });

  // reveal on scroll
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
  const prep = () => {
    let n = 0;
    view.querySelectorAll(SEL).forEach((el) => {
      if (el.dataset.fx) return; el.dataset.fx = "1"; el.classList.add("rv");
      el.style.setProperty("--d", `${Math.min(n++ % 6, 5) * 70}ms`); io.observe(el);
    });
    view.querySelectorAll("[data-count]").forEach((el) => { if (el.dataset.done) return; el.dataset.done = "1"; countUp(el); });
  };
  new MutationObserver(prep).observe(view, { childList: true, subtree: true }); prep();

  // tilt + spotlight on cards, magnetic buttons
  if (fine) {
    view.addEventListener("pointermove", (e) => {
      const c = e.target.closest(".card, .slab, .item, .chapter, .chapters > a");
      if (c) {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty("--mx", `${x * 100}%`); c.style.setProperty("--my", `${y * 100}%`);
        c.style.setProperty("--rx", `${((0.5 - y) * 6).toFixed(2)}deg`); c.style.setProperty("--ry", `${((x - 0.5) * 8).toFixed(2)}deg`);
        c.classList.add("tilt");
      }
      const b = e.target.closest(".btn.primary");
      if (b) { const r = b.getBoundingClientRect(); b.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * 0.2).toFixed(1)}px)`; }
    }, { passive: true });
    view.addEventListener("pointerout", (e) => {
      const c = e.target.closest(".tilt"); if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); c.classList.remove("tilt"); }
      const b = e.target.closest(".btn.primary"); if (b && !b.contains(e.relatedTarget)) b.style.transform = "";
    });
  }
  // press ripple
  view.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".btn, .chip"); if (!b) return;
    const r = b.getBoundingClientRect(), s = document.createElement("span"); s.className = "ripple";
    s.style.left = `${e.clientX - r.left}px`; s.style.top = `${e.clientY - r.top}px`; b.append(s); setTimeout(() => s.remove(), 650);
  });
}
function countUp(el) {
  const to = parseInt(el.dataset.count, 10); if (!to) return; let t0 = null;
  const step = (t) => { t0 ??= t; const p = Math.min((t - t0) / 900, 1); el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
