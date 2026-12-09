# Architecture

```
            ┌────────────── Expo app (apps/app) ──────────────┐
            │  Web (static export)   Android / iOS (EAS)      │
            └───────┬─────────────────────────┬───────────────┘
                    │ same origin             │ https://drmushtaque.com/api
                    ▼                         ▼
        ┌──────── Cloudflare Worker "drmushtaque" (apps/api, Hono) ────────┐
        │ static assets (web build) · /api/* · /files/* · legacy 301s · cron │
        └───────┬───────────────────────┬──────────────────────┬────────────┘
                ▼                       ▼                      ▼
          D1 drmushtaque-prod     R2 drmushtaque-media     YouTube RSS (cron 15 min → drafts)
          (content, users,        (PDFs, images, audio;    → bayans table → push
           progress, audit)        drmushtaque.com/files)
```

## Why this stack
- **Expo universal app**: one React Native codebase renders the website and the native apps, so every feature exists
  in both. EAS Update ships JS/UI changes over the air to installed apps; a Play Store build is needed only when
  native modules change (`runtimeVersion: fingerprint` keeps OTA updates compatible).
- **Cloudflare Workers + D1 + R2**: domain already on Cloudflare, no servers to patch (the WP site was hacked),
  global cache, R2 has zero egress fees — important for 2+ GB of books.

## Content flow
Admins edit content in `/admin` → API writes D1/R2 → web and apps read the API → visible immediately, no rebuild.

## Data model (apps/api/src/db/schema.ts)
pages · categories · articles · books · bayans · duas · schedule_events · notices · zikr_definitions ·
user_progress · bookmarks · push_tokens · redirects · audit_log · team_members (+ Better Auth tables in Phase 3).

## Files
R2 keys: `legacy/<yyyy>/<mm>/<name>` for migrated WordPress media (keeps old URLs mappable),
`books/<slug>.pdf`, `covers/<slug>.webp`, `audio/<id>.mp3` for new uploads. Served from
Files are served by the Worker at `drmushtaque.com/files/*` from R2 (Range support, 1-year immutable cache). No separate files domain.

## Speed and offline
- One web bundle (`asyncRoutes: false`): lazy route chunks showed a blank screen on slow phones.
  Keep it small: icons from `components/icons.ts`; runtime helpers from `@drmushtaque/shared/pure` (keeps zod out).
- `useApi` keeps every response in memory and on the device; copies are read before the first draw and the main
  lists are prefetched.
- `apps/app/public/sw.js` serves hashed files from cache and falls back to the saved shell offline.
  `/_expo/*` and `/assets/*` are sent with a one-year immutable cache.

## Cost (expected)
| Item | Expected |
|---|---|
| Workers | free tier to start; $5/mo paid plan if CPU/requests need it |
| R2 | ~2.5 GB of 10 GB free; egress free |
| D1 | well within free tier |
| Expo EAS | free tier (OTA updates + limited builds) |
| Google Play | $25 one-time |
Set Cloudflare usage alerts for Workers requests and R2 storage.
