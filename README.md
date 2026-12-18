# AIO (All In One)

AI + Tools + Learn + Creative. A free static web app: HTML/CSS/JS, Supabase (read-only), GitHub Pages, PWA.
No ads, no login, no paid services. See [PLAN.md](PLAN.md) for the architecture.

## Status
- [x] Phase 1: plan
- [x] Phase 2: layout, navigation, dark/light themes, Home, search
- [x] Phase 3: tools, AI helpers, Learn, Creative, Profile (below)
- [ ] Phase 4: Supabase prompt library (prompts currently come from `data/fallback-prompts.json`)
- [ ] Phase 5: PWA
- [x] Hosting: GitHub Pages, deployed from `main` (Settings > Pages > Deploy from branch)

## What works now
**Tools** (all run in your browser, nothing is uploaded): word and character counter, case converter, JSON formatter and validator, QR code generator (PNG download), password generator (`crypto.getRandomValues`), unit converter (length, weight, temperature, data), text formatter.

**AI section**: this is *not* a live AI model. It has a prompt library (search, categories, copy), an offline extractive summarizer that picks key sentences, and an offline text cleanup tool.

**Learn / Creative**: curated free external resources in six categories each, from `data/learn.json` and `data/creative.json`. AIO does not host courses or issue certificates.

**Profile**: theme, optional name, saved items, privacy information and a confirmed "clear local data" action. Everything is stored in this browser only.

## Editing resources
Add or change links in `data/learn.json` / `data/creative.json`. The **Check external links** workflow (Actions tab) tests every URL. You can also run `node scripts/check-links.mjs`.

## Dependencies
One vendored file set: [`qrcode-generator`](https://github.com/kazuhikoarase/qrcode-generator) 2.0.4 (MIT) in `vendor/`. No other third-party code.

## Run locally
No build step. From the repo folder:

    python3 -m http.server 8000

then open http://localhost:8000. (Opening index.html directly will not work, because it uses ES modules.)

## Notes
- Preferences (theme) are stored in this browser's localStorage only.
- Never commit secret keys. Only the Supabase *publishable* key will ever appear in `js/config.js`.
