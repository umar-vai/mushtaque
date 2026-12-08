# Security notes

## Old WordPress compromise (findings, Dec 2026)
- Suspicious admin-capable accounts in the WP database: `tIb7Ag9J` (registered 2022, before the site existed)
  and `saxostaz` (registered 2026-10-19). Treat as attacker accounts.
- Plugin `miniorange-secure-mcp-server` with OAuth client/token tables — remote-access surface.
- Published page/post content scanned: no injected scripts; iframes were only the EmbedPress PDF viewer and SoundCloud.
- Nothing executable (PHP/JS/.htaccess) is migrated. Media is re-downloaded over HTTPS and verified by size + file
  signature before going to R2.

## Rules for the new system
- No secrets in git (public repo). Worker secrets via `wrangler secret put`; CI via GitHub Actions secrets.
- Admin routes: server-side role check + `audit_log` row per write. Least privilege: `editor` cannot manage users.
- Uploads: allow-list MIME (PDF, JPEG/PNG/WebP, MP3/M4A/Opus), size caps, signature check, random keys.
- Rendered HTML content passes an allow-list sanitizer (see `tools/migrate/extract-content.mjs`; same rules in API).
- Security headers via `hono/secure-headers`; Turnstile on public forms; Cloudflare WAF managed rules on the zone.

## After cutover (owner approval needed)
Final backup of Hostinger → delete WordPress files + database → rotate Hostinger, DB, email passwords →
revoke any API tokens created for the old site.
