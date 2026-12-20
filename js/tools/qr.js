import { toolPage } from "../ui.js?v=20261220b";
import { qrcode, stringToBytes } from "../../vendor/qrcode.mjs";
import { stringToBytes as utf8 } from "../../vendor/qrcode_UTF8.mjs";

qrcode.stringToBytes = utf8 || stringToBytes; // encode text as UTF-8 so non-English text scans correctly

export function drawQr(canvas, text, { level = "M", size = 512 } = {}) {
  const qr = qrcode(0, level);
  qr.addData(text); qr.make();
  const n = qr.getModuleCount(), quiet = 4;
  const cell = Math.max(1, Math.floor(size / (n + quiet * 2)));
  const px = cell * (n + quiet * 2);
  canvas.width = canvas.height = px;
  const c = canvas.getContext("2d");
  c.fillStyle = "#fff"; c.fillRect(0, 0, px, px);
  c.fillStyle = "#000";
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (qr.isDark(r, k)) c.fillRect((k + quiet) * cell, (r + quiet) * cell, cell, cell);
  return px;
}

export function qrTool(root) {
  const body = toolPage(root, { id: "qr", title: "QR code generator", desc: "Make a QR code from text or a link, then download it as a PNG. Generated on your device." });
  body.innerHTML = `
    <label class="lab" for="in">Text or URL<textarea class="field" id="in" style="min-height:110px" placeholder="https://example.com" spellcheck="false"></textarea></label>
    <div class="row">
      <label class="lab">Error correction<select class="input" id="lvl"><option value="L">Low (7%)</option><option value="M" selected>Medium (15%)</option><option value="Q">Quartile (25%)</option><option value="H">High (30%)</option></select></label>
      <label class="lab">Image size<select class="input" id="size"><option value="256">256 px</option><option value="512" selected>512 px</option><option value="1024">1024 px</option></select></label>
    </div>
    <div class="msg" id="msg" role="status" aria-live="polite"></div>
    <div class="qr-wrap"><canvas id="cv" width="10" height="10" aria-label="Generated QR code" hidden></canvas><span id="ph" style="color:#555">Your QR code will appear here</span></div>
    <div class="row"><button type="button" class="btn primary" id="dl" disabled>Download PNG</button><button type="button" class="btn" id="clear">Clear</button></div>`;
  const $ = (s) => body.querySelector(s), cv = $("#cv"), msg = $("#msg"), dl = $("#dl");
  const say = (t) => { msg.textContent = t; msg.className = "msg " + (t ? "err" : ""); };
  const run = () => {
    const text = $("#in").value;
    if (!text.trim()) { cv.hidden = true; $("#ph").hidden = false; dl.disabled = true; say(""); return; }
    try {
      drawQr(cv, text, { level: $("#lvl").value, size: +$("#size").value });
      cv.hidden = false; $("#ph").hidden = true; dl.disabled = false; say("");
    } catch {
      cv.hidden = true; $("#ph").hidden = false; dl.disabled = true;
      say("That text is too long for a QR code at this error-correction level. Shorten it or choose Low.");
    }
  };
  ["input", "change"].forEach((ev) => body.addEventListener(ev, (e) => { if (e.target.matches("#in,#lvl,#size")) run(); }));
  dl.addEventListener("click", () => cv.toBlob((blob) => {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "aio-qr-code.png";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, "image/png"));
  $("#clear").addEventListener("click", () => { $("#in").value = ""; run(); $("#in").focus(); });
}
