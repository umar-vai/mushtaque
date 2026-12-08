# Roadmap

Status legend: [x] done · [~] in progress · [ ] todo. Update this file whenever a step finishes.

## Phase 0 — Foundations
- [x] Monorepo (npm workspaces): `apps/app`, `apps/api`, `packages/shared`, `packages/ui`
- [x] D1 `drmushtaque-prod` created + initial migration applied (local + remote)
- [x] R2 bucket `drmushtaque-media` created
- [x] CLAUDE.md + docs
- [ ] GitHub Actions: CI (typecheck/test), preview deploy on PR, production deploy on `main`
- [ ] Cloudflare API token + Expo token added as GitHub secrets (user action)

## Phase 1 — Content rescue
- [x] Hostinger uploads listed (990 files, 2.32 GB; 145 PDFs = 2.23 GB)
- [~] All media downloaded over HTTPS with size + magic-byte checks (`tools/migrate/download-uploads.mjs`)
- [x] Content extracted + sanitized → `content/seed/*.json` (39 pages, 21 articles, 25 categories, 145 books)
- [~] Media uploaded to R2 under `legacy/<yyyy>/<mm>/<file>`
- [x] Seed D1 from `content/seed` (`tools/migrate/seed-d1.mjs`) — re-run after downloads finish to fill file sizes
- [ ] Clean up book titles/authors/categories (many PDFs have filename-based titles)
- [x] Legacy URL → new URL redirect table (60 rows in `redirects`)

## Phase 2 — Design system & core screens
- [ ] Pick a design direction (artifact with 2–3 directions) → lock tokens in `packages/ui`
- [ ] Fonts (Tiro Bangla / Noto Sans Bengali / Amiri), text-size setting, dark mode
- [ ] Tabs: হোম · বয়ান · কিতাব · আমল · আরও
- [ ] Home, Bayan list + player, Kitab library + PDF reader, Dua, Zikr counter, Daily amal, Schedule,
      About Hazrat, Madrasa/Khanqah, Articles, Q&A, Donate (info)

## Phase 3 — Auth & admin
- [ ] Better Auth (Google) on Workers + D1, roles user/editor/admin
- [ ] Progress sync (zikr, amal, reading position, bookmarks)
- [ ] Admin: CRUD for pages, articles, books (R2 upload), bayans, duas, schedule, notices, users; audit log

## Phase 4 — Integrations
- [ ] YouTube RSS cron → bayans (code exists: `apps/api/src/youtube.ts`; needs channel id)
- [ ] Push: Expo push (app) + Web Push (browser) for new video / notices
- [ ] Prayer times (adhan, Hanafi, Dhaka default) + reminders
- [ ] Offline books and duas on mobile

## Phase 5 — Cutover
- [ ] Staging at preview URL, content parity check
- [ ] `drmushtaque.com` → Worker custom domain, `files.drmushtaque.com` → R2 custom domain
- [ ] Keep WP read-only 1–2 weeks → final backup → remove WP from Hostinger (needs owner approval) → rotate passwords

## Phase 6 — Mobile release
- [ ] EAS project, icons/splash, Android package `com.drmushtaque.app`
- [ ] Play Console listing (owner creates developer account), internal → production
- [ ] OTA channels `preview` / `production`

## Needed from the owner
- YouTube channel URL · logo/photos · who gets admin access · Google OAuth client · Expo account · Play developer account
