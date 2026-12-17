export function wordCounter(root) {
  root.innerHTML = `
    <p class="crumbs"><a href="#/">Home</a> / <a href="#/tools">Tools</a> / Word counter</p>
    <header class="hero"><h1>Word &amp; character counter</h1><p>Paste or type text. Everything is counted in your browser. Nothing is uploaded.</p></header>
    <div class="panel">
      <label class="sr" for="txt">Your text</label>
      <textarea class="field" id="txt" placeholder="Start typing or paste text here" spellcheck="false"></textarea>
      <div class="stats" id="stats" aria-live="polite"></div>
      <div><button class="btn" id="clear" type="button">Clear</button></div>
    </div>`;
  const txt = root.querySelector("#txt"), stats = root.querySelector("#stats");
  const render = () => {
    const t = txt.value;
    const words = (t.trim().match(/\S+/g) || []).length;
    const sentences = (t.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || []).filter((x) => x.trim()).length;
    const paragraphs = t.split(/\n\s*\n/).filter((x) => x.trim()).length;
    const mins = words / 200;
    const read = !words ? "0 min" : mins < 1 ? "< 1 min" : `${Math.round(mins)} min`;
    const cells = [["Words", words], ["Characters", [...t].length], ["No spaces", [...t.replace(/\s/g, "")].length], ["Sentences", sentences], ["Paragraphs", paragraphs], ["Reading time", read]];
    stats.innerHTML = cells.map(([l, v]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("");
  };
  txt.addEventListener("input", render);
  root.querySelector("#clear").addEventListener("click", () => { txt.value = ""; render(); txt.focus(); });
  render();
}
