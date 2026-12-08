# Sign-in and admin panel

## How it works
- **Better Auth** runs inside the Worker at `/api/auth/*`, storing users and sessions in D1 (`user`, `session`, `account`, `verification`).
  Only Google sign-in is enabled. Web uses an httpOnly cookie; the Android/iOS app opens the system browser and returns via
  the `drmushtaque://` scheme, keeping the session in the phone's secure keystore (`expo-secure-store`).
- **Roles** (`user.role`): `user` (default), `editor` (all content), `admin` (content + users + audit log).
  Emails in the `ADMIN_EMAILS` secret are always admins (use it for the first admin; give everyone else roles in the panel).
- **Checks are on the server**: every `/api/admin/*` route runs `requireRole` (`apps/api/src/session.ts`). The app's `/admin`
  guard only hides screens. Writes from a browser must come from our own origin (CSRF check in `routes/admin.ts`).
- **Audit log**: every create/update/delete/upload/role change writes a row to `audit_log`; deletes keep the full old row.
  Visible to admins at `/admin/audit`.
- **Rich text** (pages, articles) is sanitized on the server with the allow-list in `packages/shared/src/sanitize.ts`.
- **Uploads**: PDFs/audio/images go straight to R2 in 20 MB parts (`/api/admin/upload/*`), from the website on a computer.
- **Progress sync** (`/api/me/progress`): zikr counts merge by max, so taps on two devices are never lost; undo/reset overwrite.

## One-time setup (owner)
1. Google Cloud Console → APIs & Services → Credentials → **Create OAuth client ID**, type *Web application*:
   - Authorized JavaScript origins: `https://drmushtaque.com` (and the workers.dev URL while testing)
   - Authorized redirect URIs: `https://drmushtaque.com/api/auth/callback/google`
     (and `https://drmushtaque.muhammadabdullahfahad5.workers.dev/api/auth/callback/google` while testing)
   - OAuth consent screen: app name "ড. মুশতাক আহমদ", scopes `email`, `profile`, `openid` only.
2. Set the Worker secrets (from `apps/api`):
   ```
   npx wrangler secret put GOOGLE_CLIENT_ID
   npx wrangler secret put GOOGLE_CLIENT_SECRET
   npx wrangler secret put ADMIN_EMAILS        # e.g. first.admin@gmail.com,second@gmail.com
   ```
   `BETTER_AUTH_SECRET` is already set. Never rotate it casually: it signs every session (all users get signed out).
3. When the site moves to `drmushtaque.com`, change `BETTER_AUTH_URL` in `wrangler.jsonc`.

## Local development
`apps/api/.dev.vars` (copy `.dev.vars.example`). Without real Google keys you can still test the admin panel by creating a
session row in local D1 and setting the signed `better-auth.session_token` cookie (HMAC-SHA256 of the token with
`BETTER_AUTH_SECRET`, base64, `token.signature`, URL-encoded).
