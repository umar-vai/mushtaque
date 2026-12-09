# drmushtaque — Dr. Mushtaque Ahmad web + mobile app

Rebuild of drmushtaque.com (old WordPress on Hostinger, compromised by malware) as **one Expo universal app**
(web on Cloudflare + native Android/iOS) for a Bangla Islamic scholar, his khanqah and madrasa.
Audience includes elderly, non-technical people: clarity and large readable Bangla text beat decoration.

## Read first
- `CHATGPT.md` — cross-agent handover and ChatGPT change log (review before continuing another agent's work)
- `docs/roadmap.md` — phases, what is done, what is next (keep it updated when you finish work)
- `docs/architecture.md` — stack, data model, request flow, costs
- `docs/design-system.md` — tokens and UI rules (anti "AI slop" rules are mandatory)
- `docs/auth-and-admin.md` — sign-in, roles, admin API, uploads, audit log, secrets
- `apps/app/AGENTS.md` — Expo SDK rules (Expo changes every SDK: check versioned docs, never trust memory)

## Layout
- `apps/app` — Expo SDK 58 + Expo Router (`src/app/` = routes). Web export goes to `apps/api/public`.
- `apps/api` — Hono Worker on Cloudflare: `/api/*` JSON, `/files/*` R2 fallback, legacy WP 301s, cron (YouTube RSS).
  D1 `drmushtaque-prod` (binding `DB`), R2 `drmushtaque-media` (binding `MEDIA`). Schema: `src/db/schema.ts` (Drizzle).
- `packages/shared` — zod schemas/types shared by app and api. `packages/ui` — design tokens.
- `content/seed` — public content extracted from the old WordPress (pages, articles, categories, books).
- `tools/migrate` — one-off migration scripts (not deployed).

## Commands (repo root, npm workspaces)
- `npm install` — install everything
- `npm run dev:app` — Expo web dev server (Expo Go on a phone: `npm start -w app`)
- `npm run dev:api` — Worker locally with local D1/R2 (`npm run db:migrate:local -w api` first)
- `npm run typecheck` / `npm test` — run before finishing any task
- `npm run build:web` — export web app into `apps/api/public`
- Schema change: edit `apps/api/src/db/schema.ts` → `npm run db:generate -w api` → commit the new migration.
- Add an Expo package: `cd apps/app && npx expo install <pkg>` (never plain npm install for RN packages).

## Rules
- The GitHub repo is PUBLIC. Never commit secrets, `.dev.vars`, `.env*`, SQL dumps, user data or raw PDFs.
  Secrets live in GitHub Actions secrets and `wrangler secret`.
- Cloudflare account: `1fdb3252722874771d6dc733d7cd6cb4` (pinned in `apps/api/wrangler.jsonc`).
- Content is managed in the admin panel (D1/R2), never hard-coded in the app. UI/feature changes ship to phones
  via EAS Update (OTA); only native changes need a new store build.
- All user-facing copy is natural Bangla. Arabic text uses the Arabic font with RTL. Base font ≥18px, tap targets ≥48px.
- Admin endpoints must check role server-side (`editor`/`admin`) and write to `audit_log`.
- YouTube: use the official IFrame player inside our branded frame; do not hide YouTube attribution or strip audio
  from YouTube (ToS / Play policy). Audio bayans are files in R2.
- Bayan videos are hand-picked by the office (paste a link in admin; title/thumbnail come from YouTube).
  Never bulk-import the channel (~2,500 videos); the cron only adds new channel videos as hidden drafts.
- Work on a branch and open a PR; CI checks it. Merging to `main` deploys straight to https://drmushtaque.com (no staging site).
