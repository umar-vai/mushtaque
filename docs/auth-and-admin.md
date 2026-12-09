# Sign-in and admin panel

## How it works
- **Better Auth** runs inside the Worker at `/api/auth/*`, storing users and sessions in D1 (`user`, `session`, `account`, `verification`).
  Only Google sign-in is enabled. Web uses an httpOnly cookie; the Android/iOS app opens the system browser and returns via
  the `drmushtaque://` scheme, keeping the session in the phone's secure keystore (`expo-secure-store`).
- **Roles**: `user` (default), `editor` (shown as ম্যানেজার), `admin` (everything, including the team and audit log).
  Emails in the `ADMIN_EMAILS` secret are always admins and cannot be changed in the panel.
- **Team** (`/admin/team`, table `team_members`, keyed by lower-case e-mail so a person can be added before their first
  sign-in): a manager gets chosen sections plus add / edit / delete rights. Admins cannot change their own entry.
  The rules are in `apps/api/src/access.ts` (`grantFor`, `can`); older `user.role` values still work.
- **Checks are on the server**: every `/api/admin/*` route runs a role or section check (`apps/api/src/session.ts`,
  `allow()` in `routes/admin.ts`). The app only hides buttons. Writes from a browser must come from our own origin
  (CSRF check in `routes/admin.ts`).
- **Audit log**: every create/update/delete/upload/role change writes a row to `audit_log`; deletes keep the full old row.
  Visible to admins at `/admin/audit`.
- **Rich text** (pages, articles) is sanitized on the server with the allow-list in `packages/shared/src/sanitize.ts`.
- **Uploads**: PDFs/audio/images go straight to R2 in 20 MB parts (`/api/admin/upload/*`), from the website on a computer.
- **Last read** (`/api/me/last-read`): the book opened most recently on any device.
- **Progress sync** (`/api/me/progress`): zikr counts merge by max, so taps on two devices are never lost; undo/reset overwrite.
- **Saved list** (`/api/me/bookmarks`): newest change wins per item; removal is stored as a flag so it reaches other devices.

## One-time setup (owner)
1. Google Cloud Console → APIs & Services → Credentials → **Create OAuth client ID**, type *Web application*:
   - Authorized JavaScript origins: `https://drmushtaque.com`
   - Authorized redirect URIs: `https://drmushtaque.com/api/auth/callback/google`
   - OAuth consent screen: app name "ড. মুশতাক আহমদ", scopes `email`, `profile`, `openid` only.
2. Set the Worker secrets (from `apps/api`):
   ```
   npx wrangler secret put GOOGLE_CLIENT_ID
   npx wrangler secret put GOOGLE_CLIENT_SECRET
   npx wrangler secret put ADMIN_EMAILS        # e.g. first.admin@gmail.com,second@gmail.com
   ```
   `BETTER_AUTH_SECRET` is already set. Never rotate it casually: it signs every session (all users get signed out).

## Local development
`apps/api/.dev.vars` (git-ignored) needs `BETTER_AUTH_URL=http://localhost:8787`, `BETTER_AUTH_SECRET` and `ADMIN_EMAILS`.
Run `npx wrangler dev --local-upstream localhost:8787` from `apps/api`: without that flag wrangler rewrites the
`Origin` header to drmushtaque.com and admin writes fail with `bad_origin`. Without real Google keys you can still test the admin panel by creating a
session row in local D1 and setting the signed `better-auth.session_token` cookie (HMAC-SHA256 of the token with
`BETTER_AUTH_SECRET`, base64, `token.signature`, URL-encoded).
