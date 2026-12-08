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
- [x] Design direction chosen: **A · Manuscript** (`design/directions.md`) → tokens locked in `packages/ui`
- [x] Fonts (Tiro Bangla headings, Hind Siliguri body, Amiri Arabic), text-size control (5 steps), real dark mode
- [x] Navigation: bottom tabs হোম · বয়ান · কিতাব · আমল · আরও on phones, top nav on desktop (≥1024px)
- [x] Home (prayer strip, next schedule, latest bayan, today's amal, kitab shelf), Bayan list + branded player,
      Kitab library + reader (inline PDF on web, system viewer on native), Amal zikr counter, Duas, Schedule,
      Articles, generic pages (About, Madrasa, Fatwa, Donate…), Settings
- [x] Deployed to the workers.dev preview; deep links verified (missing `/_expo/*` chunks now 404 instead of index.html)
- [ ] Native check on an Android phone (Expo Go)
- [ ] Bayan audio player (expo-audio, background playback) once audio files exist in R2
- [ ] Accessibility + design critique pass on every screen
- [x] Motion system (`components/Motion.tsx`): entrance stagger, press feedback, tab pill, section hairlines,
      prayer progress thread, zikr ring glide + haptics, loading placeholders; reduced-motion aware, CSS on web

## Phase 3 — Auth & admin (see docs/auth-and-admin.md)
- [x] Better Auth (Google) on Workers + D1, roles user/editor/admin, ADMIN_EMAILS bootstrap
- [x] Progress sync for zikr counts (merge by max across devices)
- [x] Admin panel `/admin`: pages, articles, categories, books (PDF upload to R2), bayans, duas, schedule, notices;
      users & roles; audit log. Server-side role checks, CSRF origin check, HTML sanitized on write
- [ ] Owner: Google OAuth client + `wrangler secret put GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / ADMIN_EMAILS`
- [ ] Sign-in tested on a real Android build (needs EAS build; Expo Go can't use the custom scheme)
- [ ] Reading position + bookmarks sync; admin-managed zikr list (zikr_definitions)
- [x] Notices shown in the app: home banner (last 30 days, dismissible per device), `GET /api/notices`
- [ ] Push on notice publish (Phase 4)

## Phase 4 — Integrations
- [~] YouTube RSS cron → bayans: channel `UCcJCKagn8EDWru7lk19H_Vg` (youtube.com/@DrMushtaque) set in wrangler,
      runs every 15 min, trailing channel name stripped from titles, Shorts skipped (bayans = full talks).
      RSS only lists the newest 15 videos →
      [x] Admin: paste a YouTube link → YouTube title + thumbnail filled in (oEmbed, no key), plays in our player
      [ ] one-off backfill of older videos: `tools/migrate/backfill-youtube.mjs` (YouTube Data API v3) — needs a
      YouTube API key from the owner; skips Shorts/clips ≤ 3 min
- [ ] Push: Expo push (app) + Web Push (browser) for new video / notices
- [x] Prayer times (adhan, Hanafi, Dhaka) on home with progress thread
- [x] Prayer reminders on phones: Settings → off / at time / 10 min before; local notifications (expo-notifications),
      3 days scheduled and rolled forward on every launch, no server; web hides the option
- [ ] Reminder location other than Dhaka (city picker)
- [ ] Offline books and duas on mobile

## Phase 5 — Cutover
- [x] No staging by decision; production only (merge to `main` deploys)
- [x] `drmushtaque.com` + `www` → Worker custom domain; files served at `drmushtaque.com/files` (no separate subdomain)
- [ ] Content parity check against the old site
- [ ] Keep WP read-only 1–2 weeks → final backup → remove WP from Hostinger (needs owner approval) → rotate passwords

## Phase 6 — Mobile release
- [ ] EAS project, icons/splash, Android package `com.drmushtaque.app`
- [ ] Play Console listing (owner creates developer account), internal → production
- [ ] OTA channels `preview` / `production`

## Needed from the owner
- ~~YouTube channel URL~~ (done: @DrMushtaque) · YouTube Data API key (one-off backfill) · logo/photos · who gets admin access · Google OAuth client · Expo account · Play developer account
