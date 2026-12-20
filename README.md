# AIO (All In One)

AI + Tools + Learn + Creative. A free static web app: HTML/CSS/JS, Supabase (read-only), GitHub Pages, PWA.
No ads, no login, no paid services. See [PLAN.md](PLAN.md) for the architecture.

## Status
- [x] Phase 1: plan
- [x] Phase 2: layout, navigation, dark/light themes, Home, search
- [x] Phase 3: tools, AI helpers, Learn, Creative, Profile (below)
- [x] Phase 4: Supabase prompt library (read-only, with automatic offline fallback to `data/fallback-prompts.json`)
- [ ] Phase 5: PWA
- [x] Hosting: GitHub Pages, deployed from `main` (Settings > Pages > Deploy from branch)

## What works now
**Tools** (three): QR code generator (PNG download), Image Background Remover (Transformers.js + the Apache-2.0 `Xenova/modnet` model, downloaded on first use; works best on photos of people), and a Coding Helper that builds a ready-to-paste prompt to generate, explain or debug code.

**AI section**: a prompt library only (search, categories, copy). AIO does not run an AI model; you copy a prompt into any AI chat. A 5-7 s skippable intro plays once per session.

**Learn / Creative**: curated free external resources. Every Learn category has exactly 5 resources (some cards hold two genuine links); Creative has six categories, from `data/learn.json` and `data/creative.json`. AIO does not host courses or issue certificates.

**Profile**: theme, optional name, saved items, privacy information and a confirmed "clear local data" action. Everything is stored in this browser only.

## Games
Five original, dependency-free browser games live under `#/games`: Tic-Tac-Toe (2 players, computer easy or medium), Memory Match, 2048, Snake and Rock Paper Scissors. Pure rules live in `js/games/logic.js` (unit-tested with `node scripts/test-games.mjs`); the UI is in `js/games/*.js`. Best scores are stored in `localStorage` under `aio.game.*` and can be reset from Profile. No sound, embeds, logins or external assets.

## Supabase prompt library (Phase 4)
- Settings live in `js/config.js`: `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. Only the public *publishable* key goes there; the code refuses `sb_secret_...` and `service_role` keys.
- The Prompt library reads `public.prompts` with one read-only `GET /rest/v1/prompts?select=id,title,category,prompt_text,description` (native `fetch`, 8 s timeout). Nothing is ever written.
- If Supabase is not configured, unreachable, times out, rejects the key or returns bad data, the library automatically shows the offline copy and says so ("Offline copy"). A live result shows "Live from Supabase". An empty table is reported as empty, never replaced silently with fake live data.
- The library has 54 prompts (9 in each of Writing, Coding, Study, Business, Creative, Productivity). `supabase/seed-prompts.sql` fills an empty table; `supabase/sync-prompts.sql` replaces the table content with the current set (run either in the Supabase SQL Editor). `data/fallback-prompts.json` must always match them. `supabase/verify-security.sql` has read-only checks for RLS and policies. No schema or policy changes are made by this repo.
- `node scripts/check-supabase.mjs` (or the **Check Supabase connection** workflow) tests the live connection read-only.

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

## SEO

The app uses `#hash` routes, which search engines treat as a single URL. To make the content discoverable, `node scripts/build-seo.mjs` generates static landing pages (`ai/`, `tools/`, `tools/<tool>/`, `learn/`, `creative/`, `games/`) from the project's own data, each with its own title, description, canonical URL, Open Graph/Twitter tags and JSON-LD, plus `sitemap.xml`. Re-run it after changing the registry or data files. `robots.txt` is included, but crawlers only read robots.txt at the domain root (`rom490.github.io/robots.txt`), which belongs to the user-site repository, so the Sitemap is best submitted in Google Search Console.
