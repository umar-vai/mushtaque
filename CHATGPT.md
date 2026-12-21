# ChatGPT — project handover and change log

Companion to [CLAUDE.md](CLAUDE.md). Keep this file up to date for both agents; it records ChatGPT changes, not a second architecture specification. Read CLAUDE.md and the relevant project docs before making changes. Follow current authorized requests and the existing architecture; do not expose credentials, personal data or private source documents in this public repository.

## Editorial handover

- Accept ordinary Bangla instructions, supplied text, PDFs or transcript excerpts. Explain content choices in plain Bangla; the editor should not need to understand Git, PRs, CI or Cloudflare.
- Help the editor prepare articles, titles, opening hooks, quotations, summaries and categories as requested. Distinguish verbatim quotations from edited/paraphrased content. Preserve the source's terminology, voice and references; do not invent religious quotations, references or authorship. If wording is adapted, label it as such. Check for duplicates and preserve existing content.
- Article drafts are not automatically approved for publication merely because they exist in a conversation. When the editor asks to add/publish the selected content, use the existing authorized admin content flow, verify article/category/slug and public rendering, and report the link. Do not require the editor to enter content manually when authorized write access is available.
- Content lives in D1/R2 via the admin API/panel, not hard-coded in the Expo app or migration seed files. See docs/architecture.md and docs/auth-and-admin.md. Use the existing permissions, sanitization and audit trail. Content-only changes do not require a Git commit or deployment; document only non-sensitive change summaries as appropriate.
- For UI/functionality changes, use the design system, relevant Expo rules, natural Bangla, accessible readable text, and preserve mobile/web compatibility.

## Code delivery and release workflow

- Start from the current main, inspect relevant files and concurrent changes, use a dedicated branch, implement the smallest safe change, and update this log in the same PR (and roadmap if relevant). Do not overwrite Claude's work.
- Run npm run typecheck, npm test and npm run build:web, or verify the equivalent GitHub Actions CI for the exact PR head. Inspect changed files and any migration impact. Never bypass failing checks or branch protection.
- The authorized delivery workflow includes pushing the branch, opening a PR, merging once required checks pass, and verifying the production deployment without asking the editor to perform Git/PR/deploy steps. Production is https://drmushtaque.com; there is no staging site. Main pushes trigger .github/workflows/deploy.yml (build, remote D1 migrations, Worker deployment, smoke test).
- Verify deployment for the actual merge SHA, /api/health, the homepage and relevant changed public routes. For native delivery, verify separately; do not claim an OTA/store release from the web deploy workflow.
- If CI fails before merge, investigate and fix within scope and rerun checks. If production deployment fails because of a change introduced by the agent, inspect logs, explain the issue in plain Bangla and prepare a fix, then ask whether to retry deployment before performing that retry. Do not make the editor execute commands. If access, required checks or approval are unavailable, report the exact blocker and actual state; never claim success without evidence.
- No unrelated changes, destructive database actions, permission modifications, credential rotation or infrastructure changes without appropriate authorization.

## Change log

Append a dated entry for each delivered task. Include the request, what changed and why, paths or public content identifiers, validation evidence, PR/commit or deployment link where available, remaining issues and any follow-up/rollback notes. Never log secrets, personal data, full private source material, or claim a pending check passed. The PR and Actions history provide the authoritative release outcome.

### 2026-12-10 — ChatGPT handover initialization

- Added this companion file to establish the editorial handover and code delivery workflow alongside existing Claude documentation.
- Reviewed CLAUDE.md, docs/roadmap.md, docs/architecture.md, docs/auth-and-admin.md, docs/working-from-phone.md and existing CI/deploy workflows.
- Existing architecture and release automation remain unchanged. No article content, database, UI, credentials, or production configuration changed in this task.
- Validation: documentation-only change; release checks and merge/deployment outcome are recorded in the associated PR and GitHub Actions, not presumed here.
- Next: receive the editor's requested blog/article content and format; use existing admin content flow for publication, or a tested PR for feature changes.

### 2026-12-14 (Claude): "Islamic Bento" redesign (presentation only)

- Request: redesign the app/site from five approved reference screens without touching content, data, routes or admin.
- Changed: design tokens (`packages/ui`), new `components/Bento.tsx`, bottom bar and top nav, home dashboard, বয়ান list
  and player, সফরসূচি, আমল, আরও, কিতাব header, shared heading/chip/button/card/empty styles. Details, the page map for
  cards without their own section (owner-approved) and the features not built are in `docs/redesign-2026-12.md`.
- No API, schema, migration, admin, auth or content change. No new dependency.
- Validation: typecheck, tests and web build pass locally; screens checked at phone, tablet and desktop sizes against a
  local Worker with the seeded content plus local-only sample rows (never sent to production).
- Not merged: merging to `main` deploys to production, so the PR waits for the owner's review.

### 2026-12-14 (ChatGPT): Islamic Bento visual finishing pass

- Request: refine the Claude-built Islamic Bento implementation to match the approved visual direction more closely; keep the existing structure and preserve content and behaviour.
- Changed: added theme-aware SVG paper-to-sage, cream-to-paper and forest-green atmosphere layers; refined the eight-point-star girih pattern and mosque/mihrab line art; applied the finish to page backgrounds, navigation, home cards, notices, bayan library/player, schedule and daily amal; refined Tiro Bangla card-title usage, type scale, spacing, radii and card elevation.
- Preserved: routes, APIs, database, CMS/admin, authentication, content, schedules, audio/video playback and existing theme preferences. No new dependency.
- Validation: GitHub Actions CI passed on PR #11 (dependency install, typecheck, test step and web build) at the checked commit. No production deployment or main-branch merge performed.
- Delivery: [PR #11](https://github.com/umar-vai/mushtaque/pull/11), branch `chatgpt/islamic-bento-finish-2026-12-14`.

### 2026-12-14 — Islamic Bento reference reconstruction

- Reworked the ivory and sage surfaces, forest-green features, girih and mosque vectors,
  masthead, card proportions, and navigation using the five supplied references.
  Fixed the boot theme and the web layering that hid card icons.
- Revised the home, bayan list/player, schedule, amal, and More layouts. Shared tokens and headers
  carry the style into the existing inner routes. Existing data, URLs, sign-in and admin code,
  preferences, and playback handlers are preserved. Screenshots and QA results accompany the PR.

### 2026-12-14 — Reference layouts and interactive controls

- Reordered the daily amal screen to match the reference: progress, working checklist, zikr controls, and a link to published advice. Completion and manual counts share the existing per-day progress record.
- Added bayan browsing by editorial topic and picks, a featured selection, editor-written summaries, and per-device notes. Migration `0006_bayan_editorial.sql` adds optional fields without replacing existing records.
- Added month selection, day filtering, and expanded event details to the schedule. Refined the shared contrast, headline weight, navigation tiles, and SVG icons.
- Verified populated states with browser-only QA fixtures and a local audio sample. The fixtures are not production content.

### 2026-12-14 — Bengali readability defaults

- Set Noto Sans Bengali as the initial font and change the default light palette to white and green, including the web boot screen and app background.
- Keep saved font and theme selections and apply the selected font to book-cover lettering.

### 2026-12-22 (Claude): design audit and retouch against Emil Kowalski's skills

- Request: audit the whole web and mobile design against https://github.com/emilkowalski/skills and retouch it; keep the structure.
- Fixed: bayan rows clipped at the right edge on phones, "ডাউনলোড" overflowing its button, a truncated weekday,
  a "সব দেখুন" control that did nothing, duplicate text-size buttons on desktop, and tab labels overlapping at the largest text size.
- Changed: faster motion with one ease-out and no bounce, no tab animation, hover/focus feedback, quieter card borders and
  shadows, one shared `SearchField`, inputs of at least 16px, a mobile-web baseline in `public/index.html`. Rules are in `docs/design-system.md`.
- Unchanged: routes, API, database, content, sign-in, admin features. No new dependency.
- Checked in a browser at 375px and 1280px, light and dark, and at the largest text size, with local fixtures (never sent to
  production). Not checked: a real phone, a screen reader. Check results are in the PR.
- Not merged: merging deploys to production, so the PR waits for the owner's review.
