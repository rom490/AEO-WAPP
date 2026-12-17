# AIO (All In One) — Phase 1 Plan

Status: **plan only, no application code yet.** Waiting for approval before Phase 2.

## 1. Repository status
- Repo `rom490/AEO-WAPP` was empty (no commits, no files) when connected.
- Your brief names the repo `aio-web-app`. The connected repo is `AEO-WAPP`, so GitHub Pages will serve at `https://rom490.github.io/AEO-WAPP/`. All asset paths will be relative, so renaming the repo later needs no code change.

## 2. Folder structure
```
/
├─ index.html            # single app shell (hash routing, works on GitHub Pages)
├─ 404.html              # redirects unknown paths back to the app
├─ manifest.webmanifest
├─ sw.js                 # service worker (static assets only)
├─ css/
│  ├─ tokens.css         # colors, spacing, radius, dark + light themes
│  ├─ base.css
│  └─ components.css
├─ js/
│  ├─ main.js            # boot, router, nav
│  ├─ config.js          # Supabase URL + publishable key (public by design)
│  ├─ store.js           # localStorage: theme, saved items, preferences
│  ├─ search.js
│  ├─ db.js              # fetch prompts from Supabase REST, with fallback
│  ├─ pages/             # home.js ai.js tools.js learn.js creative.js profile.js
│  └─ tools/             # wordcount, case, formatter, json, qr, password, units
├─ data/
│  ├─ fallback-prompts.json   # used if Supabase is unreachable
│  ├─ learn.json
│  └─ creative.json
├─ vendor/qrcode-generator.js # vendored, MIT
├─ assets/icons/         # PWA icons (192, 512, maskable), favicon
├─ .github/workflows/pages.yml
└─ README.md
```

## 3. Architecture (in plain language)
- **No framework, no build step.** Plain HTML, CSS and ES modules. GitHub Pages serves the files as they are.
- **One page, several views.** Hash routes (`#/ai`, `#/tools/json`) mean no server rewrites are needed and there are no broken links on refresh.
- **Supabase without a library.** The prompt library calls the Supabase REST endpoint with `fetch` and the publishable key. It is read-only, which matches your SELECT-only policy. No `supabase-js` is needed, so there is nothing extra to download.
- **Fallback.** If the request fails or times out, the app shows `data/fallback-prompts.json` with a small "offline copy" notice. It also has real loading, empty and error states.
- **Local data only on your device.** Theme, saved items and preferences live in `localStorage`. There is no login and nothing personal is collected.
- **PWA.** The service worker caches the app shell and static files. Supabase responses and anything private are never cached.
- **Design.** Dark by default, with a full light theme. Purple `#8B5CF6` accent, rounded cards and subtle motion. There is a sidebar on desktop and a bottom bar on mobile.

## 4. Dependencies and compatibility
| Package | Use | Licence | Status | Decision |
|---|---|---|---|---|
| `qrcode-generator` 2.0.4 | QR tool | MIT | no dependencies, ~20 KB minified | vendor one file |
| `@supabase/supabase-js` 2.x | database | MIT | active, but pulls five sub-packages | **not used**, plain `fetch` instead |
| Fonts | Inter via Google Fonts | OFL | free | self-host to stay offline-capable |

That is one third-party file in total. No paid service, no ads and no analytics.

## 5. Phases
1. **Architecture** — this document. Needs your approval.
2. **Foundation** — layout, nav, dark and light themes, Home page, search shell.
3. **Features** — AI (prompt library UI, extractive summarizer, text cleanup, templates, "offline tools, not a live AI" notice), eight tools, Learn (6 categories), Creative hub, Profile.
4. **Database** — Supabase fetch, loading, empty, error and fallback states, and a check that anon can read but not write.
5. **PWA** — manifest, icons, service worker, install test.
6. **Deployment** — GitHub Actions to Pages, relative paths, 404, live verification.

Each phase is committed and pushed separately. I test every tool before calling a phase done.

## 6. What I need from you
1. **Approval** to start Phase 2, and confirmation that `AEO-WAPP` is the right repo.
2. **Supabase Project URL and publishable key** (`sb_publishable_…`). Both are safe to put in frontend code. Never send the `service_role` or secret key.
3. **Seed prompts.** Do you want me to propose about 30 prompts across categories as an SQL `insert` for you to run, since I should not create write access?
4. **Learn and Creative links.** I will use well-known free resources and check each link. Tell me if you have favourites to include.
