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
- [x] Fonts (Tiro Bangla headings, Hind Siliguri body, Amiri Arabic), text-size control, real dark mode
- [x] Settings: five Bangla fonts, text-size slider, six themes (incl. pure black-and-white), optional moving backgrounds
- [x] Brand mark, app icons and website home-screen icons (until the office provides a logo)
- [x] Plain wording: common English words stay English in Bangla script (সেটিংস, লগইন, সেভ…)
- [x] Speed: one 1.6 MB bundle (was 4.4 MB in lazy chunks that showed a blank screen), data cache read before first draw,
      lists prefetched, instant tab switches, themed boot screen
- [x] Site-wide search (books, bayans, articles, duas)
- [x] Navigation: bottom tabs হোম · বয়ান · কিতাব · আমল · আরও on phones, top nav on desktop (≥1024px)
- [x] Home (prayer strip, next schedule, latest bayan, today's amal, kitab shelf), Bayan list + branded player,
      Kitab library + reader (inline PDF on web, system viewer on native), Amal zikr counter, Duas, Schedule,
      Articles, generic pages (About, Madrasa, Fatwa, Donate…), Settings
- [x] Deployed to the workers.dev preview; deep links verified (missing `/_expo/*` chunks now 404 instead of index.html)
- [x] "আরও" pages cleaned (about, madrasa, Demra Paiti, fatwa, recommended books, donate): migration `0004_clean_more_pages.sql`;
      page renderer turns link-only lines into big tappable rows (call / map / PDF / in-app) and dead anchors into plain text
- [x] Other legacy pages cleaned (দোয়া-দূরূদ, কুরআন, প্রবন্ধ index, দৈনিক আমল, বয়ান hubs, লিখা): migration `0005_clean_other_pages.sql`;
      article rows show a chevron
- [ ] Office: দৈনিক আমল page has only Surah Yasin ayat 1-12 (the old site's copy); add the rest or remove
- [ ] Office: add the real Demra departments and Q&A/fatwa entries (placeholder English sections were removed)
- [ ] Native check on an Android phone (Expo Go)
- [x] Bayan audio player (expo-audio; background playback and lock-screen controls on phones; not yet tried on a device)
- [x] Redesign "Islamic Bento" (2026-12-14, `docs/redesign-2026-12.md`): bento home dashboard, new bottom bar
      প্রচ্ছদ · বয়ান · সফরসূচি · লাইব্রেরি · আরও, বয়ান library + player, সফরসূচি week strip, আমল progress card
- [x] Visual finishing pass on the approved Islamic Bento screens: layered theme-aware SVG surfaces, girih and mosque line art, refined Bengali title typography, and softer card elevation; no content/API changes
- [ ] Redesign follow-ups needing data/backend: bayan summary/notes field, popular/topic filters, event detail page,
      persistent mini player (see the redesign doc)
- [~] Design critique pass (2026-12-22, against Emil Kowalski's skills): public screens audited and retouched, structure kept.
      Left: a screen-reader (TalkBack/VoiceOver) pass, a real phone check, and the admin screens
- [x] Motion system (`components/Motion.tsx`): entrance stagger, press and hover feedback,
      prayer progress thread, zikr ring glide + haptics, loading placeholders; reduced-motion aware, CSS on web

## Phase 3 — Auth & admin (see docs/auth-and-admin.md)
- [x] Better Auth (Google) on Workers + D1, roles user/editor/admin, ADMIN_EMAILS bootstrap
- [x] Progress sync for zikr counts (merge by max across devices)
- [x] Admin panel `/admin`: pages, articles, categories, books (PDF upload to R2), bayans, duas, schedule, notices;
      team members & permissions; audit log. Server-side role checks, CSRF origin check, HTML sanitized on write
- [x] Owner: Google OAuth client + `wrangler secret put GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / ADMIN_EMAILS`
- [ ] Second admin to sign in once (only one user row on 2026-12-09)
- [ ] Sign-in tested on a real Android build (needs EAS build; Expo Go can't use the custom scheme)
- [x] Saved list (books, bayans, articles): on the device, synced when signed in; newest change wins
- [x] Admin-managed zikr list (Admin → যিকির; the six built-in ones seeded by migration 0002)
- [x] Sync "last read" book across devices (page position is not available from the PDF viewers)
- [x] Article categories: chips in the list, topic pages list their articles, category picker in admin
- [x] Links inside migrated pages resolve through the redirect table (were "Unmatched Route")
- [x] robots.txt + sitemap.xml; unknown /api paths 404; localhost origins only in local dev
- [x] Admin: publish a draft bayan in one tap
- [x] Admin: add managers by Gmail, choose their sections and add / edit / delete rights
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
- [x] Prayer times and reminders for any of the 64 districts (Settings)
- [x] Offline content: every API response (≤300 KB) is also kept on the device (AsyncStorage / localStorage);
      screens show the saved copy with an "ইন্টারনেট নেই" note when the network fails (duas, books list, home…)
- [x] Offline books on phones: "কিতাবটি পড়ুন" downloads the PDF once with progress (expo-file-system), then opens
      it in the phone's PDF viewer (`File.preview`); "ফোনে রাখা" filter in the library, remove to free space
- [x] Web offline and "add to home screen" (service worker + manifest); shared links show the page's own title
- [ ] In-app native PDF reader (react-native-pdf, needs a dev build) instead of the phone's PDF app

## Phase 5 — Cutover
- [x] No staging by decision; production only (merge to `main` deploys)
- [x] `drmushtaque.com` + `www` → Worker custom domain; files served at `drmushtaque.com/files` (no separate subdomain)
- [~] Content parity check against the old site (renderer now keeps lines and Arabic on daily-amal; office to review)
- [ ] Office: publish bayans, add schedule, duas, notices (all empty on 2026-12-09)
- [ ] Keep WP read-only 1–2 weeks → final backup → remove WP from Hostinger (needs owner approval) → rotate passwords

## Phase 6 — Mobile release
- [ ] EAS project, splash check, Android package `com.drmushtaque.app`
- [ ] Play Console listing (owner creates developer account), internal → production
- [ ] OTA channels `preview` / `production`

## Needed from the owner
- ~~YouTube channel URL~~ (done: @DrMushtaque) · logo/photos · ~~who gets admin access~~ · ~~Google OAuth client~~ · Expo account · Play developer account
