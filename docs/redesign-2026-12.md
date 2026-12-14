# Redesign: "Islamic Bento" (2026-12-14)

A visual and navigation redesign of the existing app from five approved reference screens (home dashboard,
বয়ান library, audio player, সফরসূচি, আজকের আমল ও যিকির). Presentation only: no API, database, admin, auth
or content change. All routes and URLs are the same.

## What changed
- **Tokens** (`packages/ui`): the default light theme is now ivory `#F7F7ED`, forest green `#1B5E20`, sage cards
  `#E6ECD7` / `#EDF1E2`, muted gold `#D4B66D`, cream `#F5EACD`. New palette keys on every theme: `sage`, `sageSoft`,
  `cream`, `hero`, `heroDeep`, `onHero`, `pattern`. Radii `md 14`, `lg 18`, `xl 22`; `bento` spacing; `cardShadow`.
  The other five themes (sepia, black-and-white, night, navy, black) still work and got matching values.
- **Building blocks** (`components/Bento.tsx`): `Pattern` (faint eight-point-star lattice in a card corner),
  `Domes` (outline domes on deep green cards), `GlobalHeader` (mark, name, search, menu), `PageHero` (section
  title card), `BentoCard` / `BentoRow` / `BentoStack`, `Pill`.
- **Bottom bar**: প্রচ্ছদ · বয়ান · সফরসূচি · লাইব্রেরি · আরও (was হোম · বয়ান · কিতাব · আমল · আরও; approved by the owner).
  আমল/যিকির is on the home grid, in আরও, and in the desktop top bar.
- **Home**: next-majlis banner (from the schedule; "নতুন সফরসূচি শীঘ্রই" when empty), then the bento grid,
  then prayer times. Desktop uses a wider four/six column arrangement, not a stretched phone layout.
- **বয়ান**: title card, search box (filters titles/places), সব / ভিডিও / অডিও (also `/bayan?kind=video|audio`),
  newest bayan as the green featured card, compact rows with thumbnail, kind, duration, date and a play button.
- **Player**: sage player card, previous / −10s / play / +10s / next, one speed button (০.৭৫–১.৫×), ডাউনলোড
  (audio files only), সেভ, শেয়ার, "সম্পর্কিত বয়ান" (same kind first).
- **সফরসূচি**: now a bottom-bar page. Green next-majlis banner, a week strip with dots on days that have a majlis
  (tap to show that day), event cards with a large date block (green for the next one, cream for the rest).
- **আমল ও যিকির**: green progress card (one mark per zikr), the existing counter ring in a sage card, list as cards
  with check boxes. Zikr wording, Arabic, meanings and targets are unchanged (admin-managed).
- **আরও**: every page grouped, plus the text-size control (also still in every inner page header and Settings).
- Section headings are left-aligned (green star, title, hairline); chips, buttons, cards and empty states use the sage style.

## Visual finishing pass (2026-12-14)

A second, presentation-only pass refines the first implementation to better match the approved visual direction.

- Added theme-aware SVG atmosphere layers: soft ivory-to-sage and cream-to-paper fades on light surfaces, and restrained forest-green depth on featured cards. Monochrome and alternate themes continue to use their own palette tokens.
- Refined the eight-point-star lattice into a lighter girih-style corner ornament with a softer falloff.
- Reworked the mosque silhouette with a central dome, flanking arches and slim minarets; it remains decorative and non-interactive.
- Applied the surface treatment to the global page background, header, Bento cards, page heroes, notices, bayan rows/player, schedule cards and daily amal surfaces.
- Refined the global type scale and use Tiro Bangla for card titles while retaining Hind Siliguri for body and controls.
- Softened card elevation, adjusted radii and standardized Bento spacing.
- No new dependency, API, database, route, content, admin, authentication or media behaviour was introduced.

The gradients are intentionally quiet and broad, not glossy. The original anti-clutter rules still apply: no glassmorphism, neon, glows or decorative elements behind dense text.

## Reference cards that have no section of their own (owner's decisions, 2026-12-14)
| Reference card | Opens | Shown label |
|---|---|---|
| সবকের কাগজ | `/page/mamulat` (মামূলাত ও আসবাক) | সবক ও মামূলাত |
| নসিহত | `/page/blog` (হযরতের লেখা) | নসিহত |
| যোগাযোগ | `/page/demra-paiti-madrasa` (has the phone numbers) | যোগাযোগ |
| আজকের আমল | `/page/daily-amal` (দৈনিক আমল) | আজকের আমল |
| যিকির | `/amal` (counter) | যিকির |
| ডেমরা পাগড়ি মাদরাসা | `/page/মাদ্রাসা` | মাদ্রাসা |
Extra home cards so every existing page is one tap away: প্রবন্ধ, ফতোয়া ও প্রশ্নোত্তর, দান ও অনুদান,
প্রস্তাবিত কিতাব, সেভ করা লিস্ট, আরও সব পাতা.

## Not built (no real data or would need new backend), proposed for later
- Player tabs **সারাংশ / নোট**: bayans have no summary, notes or transcript field. Would need a schema field and admin input.
- **জনপ্রিয়** (popular) filter and topic categories for bayans: no view counts or bayan topics exist
  (a "most viewed" shelf needs a YouTube Data API key, see roadmap).
- **বিস্তারিত** button on schedule cards: there is no event detail page; the card already shows every stored field.
- Previous events on সফরসূচি: the API returns only upcoming events.
- **আজকের নসিহত** card on the amal page: no nasihat content type exists.
- Persistent mini player across pages: audio still stops when leaving the bayan page (needs a player held in the root layout).
- The reference's logo and sample names, dates and venues were not used; the site's own mark and real data are.

## Reference reconstruction (2026-12-14)

- Default to the approved ivory palette from startup, including when the operating system is dark.
  Explicitly saved themes, including the automatic theme, remain available.
- Match the compact mobile Bento proportions, with painted icons above the decoration, an editorial
  book-and-mihrab mark, a clipped girih corner on banners, and layered forest-green featured cards.
- Carry the same visual hierarchy into the bayan library and player, More, schedule and zikr. The
  schedule week strip remains visible during an empty week. More and zikr use two columns on desktop.
- Bayan titles, playing media, related entries and schedule details still come from existing records.
  Empty states render when there are no published entries. No example entries were added.
