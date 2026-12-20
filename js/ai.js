/* AIO AI engines. Two real options, no key in the code, nothing bundled:
   - "local": a small open model that runs on the visitor's own GPU through WebLLM (free, private, downloaded once and cached)
   - "gemini": Google's Gemini API using a free key the visitor pastes in; the key is kept only in this browser's localStorage. */
import { store } from "./store.js";

const WEBLLM = "https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm";
const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
const PDFJS_WORKER = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
const GEMINI = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:streamGenerateContent?alt=sse";

export const LOCAL_MODELS = [
  { id: "Qwen2.5-1.5B-Instruct-q4f16_1-MLC", label: "Balanced · Qwen2.5 1.5B (about 1 GB download)", vision: false },
  { id: "Qwen2.5-0.5B-Instruct-q4f16_1-MLC", label: "Fast · Qwen2.5 0.5B (about 0.4 GB download)", vision: false },
  { id: "Qwen2.5-Coder-1.5B-Instruct-q4f16_1-MLC", label: "Code · Qwen2.5 Coder 1.5B (about 1 GB download)", vision: false },
  { id: "Phi-3.5-vision-instruct-q4f16_1-MLC", label: "Vision · Phi-3.5 Vision (about 4 GB download, strong GPU)", vision: true }
];
export const CODE_MODEL = "Qwen2.5-Coder-1.5B-Instruct-q4f16_1-MLC";
export const settings = {
  engine: () => (store.get("aiEngine", "local") === "gemini" ? "gemini" : "local"),
  model: () => { const m = store.get("aiModel", LOCAL_MODELS[0].id); return LOCAL_MODELS.some((x) => x.id === m) ? m : LOCAL_MODELS[0].id; },
  key: () => String(store.get("aiKey", "") || ""),
  set: (k, v) => store.set(k, v)
};
export const hasWebGPU = () => typeof navigator !== "undefined" && !!navigator.gpu;
export const isVision = (engine, model) => engine === "gemini" || !!LOCAL_MODELS.find((m) => m.id === model)?.vision;

let webllm = null, eng = null, engModel = "";
/* load (or switch) the on-device model; onProgress(text, 0..1) */
export async function loadLocal(model, onProgress = () => {}) {
  if (!hasWebGPU()) throw new Error("This browser has no WebGPU, so it cannot run an AI model on this device. Use a recent Chrome or Edge, or switch to the Gemini key option.");
  if (eng && engModel === model) return eng;
  if (!webllm) { onProgress("Loading the AI runtime…", 0); webllm = await import(/* @vite-ignore */ WEBLLM); }
  if (eng) { try { await eng.unload(); } catch { /* ignore */ } eng = null; }
  eng = await webllm.CreateMLCEngine(model, { initProgressCallback: (p) => onProgress(p.text || "Loading the model…", p.progress || 0) });
  engModel = model;
  return eng;
}
export const stopLocal = () => { try { eng?.interruptGenerate(); } catch { /* ignore */ } };

/* messages: [{role:"system"|"user"|"assistant", content: string | [{type:"text",text},{type:"image_url",image_url:{url}}, {type:"pdf",data(base64)}]}]
   yields text chunks. */
export async function* chat({ engine, model, messages, signal, temperature = 0.6, maxTokens = 1024 }) {
  if (engine === "gemini") { yield* geminiStream(messages, signal, temperature, maxTokens); return; }
  const e = await loadLocal(model);
  const flat = messages.map((m) => ({ role: m.role, content: Array.isArray(m.content) ? m.content.filter((p) => p.type !== "pdf") : m.content }));
  const stream = await e.chat.completions.create({ messages: flat, stream: true, temperature, max_tokens: maxTokens });
  for await (const c of stream) {
    if (signal?.aborted) { stopLocal(); return; }
    const t = c.choices?.[0]?.delta?.content;
    if (t) yield t;
  }
}

async function* geminiStream(messages, signal, temperature, maxTokens) {
  const key = settings.key();
  if (!key) throw new Error("Add your free Gemini API key first.");
  const sys = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n");
  const contents = messages.filter((m) => m.role !== "system").map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: (Array.isArray(m.content) ? m.content : [{ type: "text", text: m.content }]).map((p) => {
      if (p.type === "image_url") { const [h, d] = p.image_url.url.split(","); return { inlineData: { mimeType: h.match(/data:(.*?);/)?.[1] || "image/jpeg", data: d } }; }
      if (p.type === "pdf") return { inlineData: { mimeType: "application/pdf", data: p.data } };
      return { text: p.text };
    })
  }));
  const body = { contents, generationConfig: { temperature, maxOutputTokens: maxTokens } };
  if (sys) body.systemInstruction = { parts: [{ text: sys }] };
  const res = await fetch(GEMINI, { method: "POST", signal, headers: { "content-type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body) });
  if (!res.ok) {
    let msg = ""; try { msg = (await res.json()).error?.message || ""; } catch { /* ignore */ }
    if (res.status === 400 && /api key/i.test(msg)) throw new Error("Google rejected that API key. Check that you pasted it correctly.");
    if (res.status === 429) throw new Error("Gemini's free limit was reached for now. Wait a minute and try again.");
    throw new Error(msg || `Gemini returned an error (${res.status}).`);
  }
  const rd = res.body.getReader(), dec = new TextDecoder(); let buf = "";
  for (;;) {
    const { done, value } = await rd.read(); if (done) break;
    buf += dec.decode(value, { stream: true });
    let i; while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!line.startsWith("data:")) continue;
      try { const j = JSON.parse(line.slice(5)); const t = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join(""); if (t) yield t; } catch { /* partial line */ }
    }
  }
}

/* ---- files ---- */
const loadScript = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(new Error("Could not load the PDF reader.")); document.head.appendChild(s); });
export async function pdfText(buf) {
  if (!window.pdfjsLib) await loadScript(PDFJS);
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
  const doc = await window.pdfjsLib.getDocument({ data: buf }).promise;
  let out = "";
  for (let p = 1; p <= doc.numPages && out.length < 400000; p++) {
    const c = await (await doc.getPage(p)).getTextContent();
    out += `\n[Page ${p}]\n` + c.items.map((i) => i.str).join(" ");
  }
  return out.trim();
}
export function imageToDataUrl(file, max = 1280) {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", 0.88));
    };
    im.onerror = () => { URL.revokeObjectURL(url); no(new Error("That image could not be read.")); };
    im.src = url;
  });
}
export const toBase64 = (buf) => { let s = ""; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };

/* ---- tiny safe markdown: code fences, inline code, bold, line breaks. Everything is escaped first. ---- */
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export function renderMd(text) {
  const parts = text.split(/```/);
  return parts.map((p, i) => {
    if (i % 2) { const nl = p.indexOf("\n"); const lang = nl > -1 ? p.slice(0, nl).trim() : ""; const code = nl > -1 ? p.slice(nl + 1) : p; return `<div class="codeblock"><div class="codebar"><span>${esc(lang || "code")}</span><button type="button" class="btn" data-copycode>Copy code</button></div><pre><code>${esc(code.replace(/\n$/, ""))}</code></pre></div>`; }
    return `<p>${esc(p).replace(/`([^`\n]+)`/g, "<code>$1</code>").replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>").replace(/\n{2,}/g, "</p><p>").replace(/\n/g, "<br>")}</p>`;
  }).join("");
}
