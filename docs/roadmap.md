# Roadmap

Status legend: [x] done · [~] in progress · [ ] todo. Update this file whenever a step finishes.
Latest audit and prioritised remaining work (Bangla): `docs/audit-2026-12-09.md`.

## Phase 0 — Foundations
- [x] Monorepo (npm workspaces): `apps/app`, `apps/api`, `packages/shared`, `packages/ui`
- [x] D1 `drmushtaque-prod` created + initial migration applied (local + remote)
- [x] R2 bucket `drmushtaque-media` created
- [x] Migration `.sql` files tracked in git (the `*.sql` ignore rule had left them out)
- [x] CLAUDE.md + docs
- [x] GitHub Actions: CI (typecheck/test/web build) on PRs, production deploy on `main` (no preview deploys)
- [x] Cloudflare API token in GitHub secrets (deploys succeed)
- [ ] Expo token as GitHub secret (user action, needed for EAS)

## Phase 1 — Content rescue
- [x] Hostinger uploads listed (990 files, 2.32 GB; 145 PDFs = 2.23 GB)
- [x] All media downloaded over HTTPS with size + magic-byte checks (`tools/migrate/download-uploads.mjs`)
- [x] Content extracted + sanitized → `content/seed/*.json` (39 pages, 21 articles, 25 categories, 145 books)
- [x] Media uploaded to R2 under `legacy/<yyyy>/<mm>/<file>`
- [x] Seed D1 from `content/seed` (`tools/migrate/seed-d1.mjs`) — file sizes filled; all 145 live PDF links checked
- [x] Clean up book titles/authors/categories, hide 14 identical copies (`tools/migrate/book-cleanup.mjs`):
      applied to `drmushtaque-prod` 2026-12-09 (131 shown, 14 hidden; backup + rollback SQL in `_private/`)
- [ ] Office to check the new names/categories; assign categories to the 5 books left without one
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
- [x] Owner: Google OAuth client + `wrangler secret put GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / ADMIN_EMAILS`
- [ ] Second admin to sign in once (only one user row on 2026-12-09)
- [ ] Sign-in tested on a real Android build (needs EAS build; Expo Go can't use the custom scheme)
- [x] Saved list (books, bayans, articles): on the device, synced when signed in; newest change wins
- [x] Admin-managed zikr list (Admin → যিকির; the six built-in ones seeded by migration 0002)
- [ ] Sync "last read" book across devices (page position is not available from the PDF viewers)
- [x] Article categories: chips in the list, topic pages list their articles, category picker in admin
- [x] Links inside migrated pages resolve through the redirect table (were "Unmatched Route")
- [x] robots.txt + sitemap.xml; unknown /api paths 404; localhost origins only in local dev
- [ ] Admin: publish a draft bayan in one tap
- [x] Notices shown in the app: home banner (last 30 days, dismissible per device), `GET /api/notices`
- [ ] Push on notice publish (Phase 4)

## Phase 4 — Integrations
- [x] Bayan videos are **hand-picked** (decided 2026-12-09; the channel has ~2,500 videos, no bulk import):
      Admin → বয়ান: paste a YouTube link → YouTube title + thumbnail filled in (oEmbed, no key), plays in our player
- [x] YouTube RSS cron (channel `UCcJCKagn8EDWru7lk19H_Vg`, every 15 min): new channel videos arrive as hidden
      **drafts** for the office to publish; Shorts skipped; channel name stripped from titles
- [ ] Optional, later: a "most viewed" shelf (would need a YouTube Data API key)
- [ ] Push: Expo push (app) + Web Push (browser) for new video / notices — later, owner provides Expo + Play accounts
- [x] Prayer times (adhan, Hanafi, Dhaka) on home with progress thread
- [x] Prayer reminders on phones: Settings → off / at time / 10 min before; local notifications (expo-notifications),
      3 days scheduled and rolled forward on every launch, no server; web hides the option
- [ ] Reminder location other than Dhaka (city picker)
- [x] Offline content: every API response (≤300 KB) is also kept on the device (AsyncStorage / localStorage);
      screens show the saved copy with an "ইন্টারনেট নেই" note when the network fails (duas, books list, home…)
- [x] Offline books on phones: "কিতাবটি পড়ুন" downloads the PDF once with progress (expo-file-system), then opens
      it in the phone's PDF viewer (`File.preview`); "ফোনে রাখা" filter in the library, remove to free space
- [ ] Web offline (service worker) — not planned unless asked
- [ ] In-app native PDF reader (react-native-pdf, needs a dev build) instead of the phone's PDF app

## Phase 5 — Cutover
- [x] No staging by decision; production only (merge to `main` deploys)
- [x] `drmushtaque.com` + `www` → Worker custom domain; files served at `drmushtaque.com/files` (no separate subdomain)
- [ ] Content parity check against the old site (daily-amal, কুরআন and audio-lectures pages lost their layout)
- [ ] Office: publish bayans, add schedule, duas, notices (all empty on 2026-12-09)
- [ ] Keep WP read-only 1–2 weeks → final backup → remove WP from Hostinger (needs owner approval) → rotate passwords

## Phase 6 — Mobile release
- [ ] EAS project, icons/splash, Android package `com.drmushtaque.app`
- [ ] Play Console listing (owner creates developer account), internal → production
- [ ] OTA channels `preview` / `production`

## Needed from the owner
- ~~YouTube channel URL~~ (done: @DrMushtaque) · logo/photos · ~~who gets admin access~~ · ~~Google OAuth client~~ · Expo account · Play developer account
