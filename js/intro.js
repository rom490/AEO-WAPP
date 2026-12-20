/* One short typographic intro per browser session, shown over the blurred site. */
const LINES = [
  ["il-brand", "AIO"],
  ["il-sub", "Your Everyday Digital Assistant."],
  ["il-p", "Get answers with AI."],
  ["il-p", "Create with powerful tools."],
  ["il-p", "Learn something new."],
  ["il-p", "Bring your ideas to life."],
  ["il-tags", "AI. Tools. Learn. Creative."],
  ["il-end", "One platform. Everyday possibilities."]
];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function intro() {
  try { if (sessionStorage.getItem("aio.intro") === "1") return; sessionStorage.setItem("aio.intro", "1"); } catch { /* private mode: show it, it simply may repeat */ }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = document.createElement("div");
  el.id = "intro"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", "AIO. " + LINES.slice(1).map((l) => l[1]).join(" "));
  el.innerHTML = `<button type="button" class="intro-skip" id="intro-skip">Skip Intro <span aria-hidden="true">→</span></button><div class="intro-stage" aria-hidden="true">${LINES.map(([c]) => `<p class="il ${c}"></p>`).join("")}</div>`;
  document.body.appendChild(el); document.body.classList.add("intro-open");
  const skip = el.querySelector("#intro-skip"); skip.focus({ preventScroll: true });
  const nodes = [...el.querySelectorAll(".il")];
  let done = false;
  const close = () => {
    if (done) return; done = true; el.classList.add("out");
    removeEventListener("keydown", onKey);
    setTimeout(() => { el.remove(); document.body.classList.remove("intro-open"); }, 500);
  };
  const onKey = (e) => { if (e.key === "Escape" || e.key === "Enter") close(); };
  addEventListener("keydown", onKey);
  skip.addEventListener("click", close);

  const type = async (node, text, ms) => {
    node.classList.add("on", "typing");
    if (node.classList.contains("il-tags")) { // word by word pop
      for (const w of text.split(" ")) { if (done) return; node.insertAdjacentHTML("beforeend", `<span class="pop">${w}</span> `); await wait(150); }
    } else {
      for (let i = 1; i <= text.length; i++) { if (done) return; node.textContent = text.slice(0, i); await wait(ms); }
    }
    node.classList.remove("typing");
  };
  (async () => {
    if (reduce) { nodes.forEach((n, i) => { n.textContent = LINES[i][1]; n.classList.add("on"); }); await wait(3500); close(); return; }
    for (let i = 0; i < LINES.length; i++) {
      if (done) return;
      await type(nodes[i], LINES[i][1], i === 0 ? 110 : 22);
      await wait(i === 0 ? 160 : i < 2 ? 150 : 120);
    }
    await wait(700); close();
  })();
}
