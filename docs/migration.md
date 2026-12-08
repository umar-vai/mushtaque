# Migration from WordPress

Source: Hostinger account `u148519723`, site root `domains/drmushtaque.com/public_html`, DB dump kept locally in
`_private/` (never committed). Permalinks were `/%postname%/` with Bangla slugs.

1. `node tools/migrate/download-uploads.mjs _private/uploads-listing.json _private/uploads 4`
   Listing comes from the Hostinger API (files under `wp-content/uploads`). Resumable; writes `_manifest.json`.
2. `node tools/migrate/extract-content.mjs _private/<dump>.sql content/seed _private/uploads/_manifest.json`
   → `pages.json`, `articles.json`, `categories.json`, `books.json` (sanitized HTML, upload URLs → `/files/legacy/...`).
3. Upload `_private/uploads/<yyyy>/<mm>/*` to R2 as `legacy/<yyyy>/<mm>/*`.
4. Seed D1 from `content/seed`.
5. Redirects: old `/<slug>` → new route; `/wp-content/uploads/*` → `files.drmushtaque.com/legacy/*` (handled in Worker).

Notes: Elementor pages were extracted from `_elementor_data` widgets (headings, text, HTML, buttons, images).
Pages like "daily a'mal" and "Demra Paiti Madrasa" were custom HTML apps — they will be rebuilt as native screens.
