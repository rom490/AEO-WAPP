import { toolPage } from "../ui.js?v=20261220c";
import { esc } from "../util.js?v=20261220c";

/* Runs entirely in the browser with Transformers.js and the open MODNet portrait-matting model (Apache-2.0).
   The library and model (about 25 MB) are downloaded from public CDNs the first time and cached by the browser. */
const LIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/+esm";
const MODEL = "Xenova/modnet";
let tf = null, model = null, processor = null;

async function getModel(say) {
  if (!tf) { say("Loading the image AI library…"); tf = await import(/* @vite-ignore */ LIB); tf.env.useBrowserCache = false; }
  if (!model) {
    say("Downloading the background-removal model (about 25 MB, first time only)…");
    /* The model host sometimes answers a first plain request with HTTP 405; a no-store request and a retry fix it. */
    const realFetch = window.fetch;
    window.fetch = (u, o) => realFetch(u, /huggingface\.co/.test(String(u?.url || u)) ? { ...(o || {}), cache: "no-store" } : o);
    try {
      for (let i = 0; ; i++) {
        try { model = await tf.AutoModel.from_pretrained(MODEL, { dtype: "fp32" }); processor = await tf.AutoProcessor.from_pretrained(MODEL); break; }
        catch (e) { if (i >= 3) throw e; await new Promise((r) => setTimeout(r, 1500 * (i + 1))); }
      }
    } finally { window.fetch = realFetch; }
  }
  return { tf, model, processor };
}
/* returns a canvas with the background made transparent */
export async function removeBackground(srcCanvas, say = () => {}) {
  const { tf, model, processor } = await getModel(say);
  say("Removing the background…");
  const url = srcCanvas.toDataURL("image/png");
  const image = await tf.RawImage.fromURL(url);
  const { pixel_values } = await processor(image);
  const { output } = await model({ input: pixel_values });
  const mask = await tf.RawImage.fromTensor(output[0].mul(255).to("uint8")).resize(image.width, image.height);
  const out = document.createElement("canvas"); out.width = image.width; out.height = image.height;
  const c = out.getContext("2d"); c.drawImage(srcCanvas, 0, 0, out.width, out.height);
  const d = c.getImageData(0, 0, out.width, out.height);
  for (let i = 0; i < mask.data.length; i++) d.data[i * 4 + 3] = mask.data[i];
  c.putImageData(d, 0, 0);
  return out;
}
const toCanvas = (file, max = 1280) => new Promise((ok, no) => {
  const u = URL.createObjectURL(file), im = new Image();
  im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c); };
  im.onerror = () => { URL.revokeObjectURL(u); no(new Error("That image could not be read. Try a JPG, PNG or WebP file.")); }; im.src = u;
});

export function bgRemover(root) {
  const body = toolPage(root, { id: "bg-remover", title: "Image Background Remover", desc: "Remove the background from a photo and download a transparent PNG. Works best on photos of people. Your image never leaves your device." });
  body.innerHTML = `<label class="lab" for="bg-file">Choose a photo (JPG, PNG or WebP)<input class="input" id="bg-file" type="file" accept="image/png,image/jpeg,image/webp"></label>
    <div class="notice"><p><b>Honest limits:</b> this model is made for portraits and people. Objects, products and animals may be cut badly. Large images are reduced to 1280 px on the longest side.</p></div>
    <div class="row"><button type="button" class="btn primary" id="bg-run" disabled>Remove background</button><button type="button" class="btn" id="bg-dl" disabled>Download PNG</button></div>
    <p class="msg" id="bg-msg" role="status" aria-live="polite"></p>
    <div class="bg-grid"><figure><figcaption class="lab">Original</figcaption><canvas id="bg-src" width="10" height="10" hidden></canvas></figure><figure><figcaption class="lab">Result</figcaption><div class="checker"><canvas id="bg-out" width="10" height="10" hidden></canvas></div></figure></div>`;
  const $ = (s) => body.querySelector(s), src = $("#bg-src"), out = $("#bg-out"), msg = $("#bg-msg");
  const say = (t, bad) => { msg.textContent = t; msg.className = "msg " + (bad ? "err" : ""); };
  let source = null, result = null;
  $("#bg-file").addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return; say(""); result = null; out.hidden = true; $("#bg-dl").disabled = true;
    try { source = await toCanvas(f); src.width = source.width; src.height = source.height; src.getContext("2d").drawImage(source, 0, 0); src.hidden = false; $("#bg-run").disabled = false; say(`Ready: ${esc(f.name)}. Press “Remove background”.`); }
    catch (ex) { source = null; src.hidden = true; $("#bg-run").disabled = true; say(ex.message, true); }
  });
  $("#bg-run").addEventListener("click", async () => {
    if (!source) return; $("#bg-run").disabled = true;
    try {
      result = await removeBackground(source, (t) => say(t));
      out.width = result.width; out.height = result.height; out.getContext("2d").clearRect(0, 0, out.width, out.height); out.getContext("2d").drawImage(result, 0, 0);
      out.hidden = false; $("#bg-dl").disabled = false; say("Done. Check the result, then download the PNG.");
    } catch (ex) { console.error(ex); say("Background removal could not run here. This needs a modern browser and an internet connection for the first download. " + (ex.message || ""), true); }
    finally { $("#bg-run").disabled = false; }
  });
  $("#bg-dl").addEventListener("click", () => { if (!result) return; result.toBlob((b) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "aio-no-background.png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }, "image/png"); });
}
