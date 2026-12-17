# AIO (All In One)

AI + Tools + Learn + Creative. A free static web app: HTML/CSS/JS, Supabase (read-only), GitHub Pages, PWA.
No ads, no login, no paid services. See [PLAN.md](PLAN.md) for the architecture.

## Status
- [x] Phase 1: plan
- [x] Phase 2: layout, navigation, dark/light themes, Home, search, first tool (word & character counter)
- [ ] Phase 3: AI, Tools, Learn, Creative content
- [ ] Phase 4: Supabase prompt library
- [ ] Phase 5: PWA
- [x] Phase 6 (early): GitHub Pages, deployed from `main` (Settings > Pages > Deploy from branch)

## Run locally
No build step. From the repo folder:

    python3 -m http.server 8000

then open http://localhost:8000. (Opening index.html directly will not work, because it uses ES modules.)

## Notes
- Preferences (theme) are stored in this browser's localStorage only.
- Never commit secret keys. Only the Supabase *publishable* key will ever appear in `js/config.js`.
