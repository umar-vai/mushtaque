# Design system — "Islamic Bento" (on the "Manuscript" base)

Since 2026-12-14 the default look is **Islamic Bento** (`docs/redesign-2026-12.md`): warm ivory paper, forest green,
soft sage cards, muted gold accents, a fading girih lattice, and mosque/mihrab silhouettes.
The visual finish uses restrained paper-to-sage and forest-green gradients to create depth without looking glossy.
Home is a navigation dashboard (bento grid); section pages start with a title card (`PageHero`). Shared surfaces and ornaments
live in `components/Bento.tsx`. Keep the Manuscript principles: readable Bangla, token-driven styling and no visual clutter.

Chosen direction: **A · Manuscript** (see `design/directions.md`). Tokens live in `packages/ui/src/index.ts`;
never hard-code colours, fonts or sizes in screens — use `useTheme()` (`c`, `fs(em)`) from `apps/app/src/theme`.

## Idea
A well-kept kitab: warm paper, deep ink green, muted gold rules, an eight-point star as the only ornament.
Calm and respectful; it should feel printed, not "app-like".

## Principles
1. Bangla-first, readable: base 18px (`BASE_FONT`), line-height ≥1.6, text-size control অ−/অ+ in every app bar
   and a slider in Settings (×0.85 to ×1.6, saved per device).
2. Obvious navigation: labeled bottom tabs (প্রচ্ছদ · বয়ান · সফরসূচি · লাইব্রেরি · আরও) on phones, top nav ≥1024px.
   Main pages use the compact `GlobalHeader` (mark, name, search, menu → আরও); inner pages keep `AppBar` with back + অ−/অ+.
   Tap targets ≥48px (`minTapTarget`). No hidden gestures; every screen has a visible back button.
3. Six themes in Settings (`palettes`): সাদা–সবুজ (default), পুরনো কাগজ, সাদা-কালো, রাত, নীল রাত, কালো-সাদা; অটো follows the phone when explicitly selected. New visitors start in সাদা–সবুজ even if the OS uses dark mode.
   The two black-and-white themes use no colour at all (`mono`), including book covers.
4. WCAG AA contrast minimum. Gold is decoration only — gold text uses `goldText`.

## Colour (light)
| token | value | use |
|---|---|---|
| bg | #FFFFFF | page |
| surface / paper | #FCFFFC / #FFFFFF | inputs, reading surface |
| sage / sageSoft | #DEEEDB / #F0F7ED | title cards / normal cards and rows |
| cream | #F4E7C7 | books card, secondary date blocks |
| hero / heroDeep / onHero | #205F32 / #0D4121 / #F7F8EE | deep green cards (বয়ান, যিকির, next majlis) |
| ink / ink2 / muted | #102719 / #2F4434 / #52634F | text |
| primary / primarySoft | #155C2B / #D4E6C4 | buttons, active tab, selected chips |
| gold / goldText | #C5A65A / #7A5B24 | rules / small gold text |
| posterBg / posterFg | #104324 / #D4B66D | bayan poster (mihrab) |
Book covers use generated cloth colours (`clothColors`), not stock images.

## Type
Default: Noto Sans Bengali for headings, body, metadata, controls and Bengali numerals. The Hind Siliguri setting pairs it with Tiro Bangla headings.
The reader may pick Noto Sans, Noto Serif, Anek or Baloo (`theme/fontChoices.ts`); use `useTheme().f`, never a hard-coded
Bangla family. Arabic is always Amiri (RTL). Preserve generous Bengali line-height and avoid clipping vowel marks.
Numbers, dates and times are shown in Bangla numerals (`lib/bn.ts`); dates show Gregorian + Bangla + Hijri.

## Components (`apps/app/src/components`)
`T` (text variants/tones), `Atmosphere` (theme-aware layered SVG gradients), `Pattern` (fading girih lattice),
`Domes` (mosque/mihrab line art), `SectionTitle` (star + gold hairline), `Frame` (double gold rule), `Button`/`Chip`,
`SearchField`, `AppBar`, `Screen`, `PrayerStrip`, `ScheduleCard`, `Poster`, `BayanCard`, `BookCover`, `AmalSummary`, `Empty`,
`Html` (sanitized subset renderer), `YouTubePlayer` (branded frame, YouTube attribution kept), `PdfView`.

## Motion (`components/Motion.tsx`, tokens `motion` in `packages/ui`)
Audited 2026-12-22 against Emil Kowalski's design-engineering skills (https://github.com/emilkowalski/skills).
Motion explains a change or answers a touch; otherwise there is none.
- **Values:** `fast` 140ms (press), `base` 200ms (entering), `slow` 280ms (longest allowed), one strong ease-out
  `cubic-bezier(0.23, 1, 0.32, 1)`. Never ease-in, never a bounce.
- **Seen many times a day = no animation:** tab switches, selected chips, day selection and the zikr number change at once.
- **Cheap only:** animate opacity and transform. Web uses CSS keyframes/transitions (no JS per frame);
  phones use `Animated` with the native driver. No animation library (no extra bundle).
- **Only while the app opens:** `Enter` animates the first screen; after that, pages change instantly
  (no re-entrance, no blank frame). Nothing loops except `Placeholder` and the optional background effect.
- **Feedback:** `Tap` (drop-in Pressable) sinks to 0.97 on press, and shades slightly on hover only where there is a real
  pointer. `Turn` rotates an expand chevron. Light haptic per zikr count on phones, success haptic at the target.
- **Background effects** (`components/Effects`): জোনাকি, পাখি, পাতা, তারা. Off by default, chosen by the reader in
  Settings, never take touches, stop for reduced motion.
- **Reduced motion:** movement is dropped, a short fade stays (`useReducedMotion`).
- Use the primitives — never hand-roll `Animated` in screens. No parallax, no bouncing icons, no infinite pulses.

## Surfaces, spacing and controls
- Cards: 1px `line` border + the soft two-layer `cardShadow`. No white inner border, no accent strip on one side.
- `bento.gap`/`gapWide` between cards, `bento.pad` inside; an element nested in a card uses `radius.inner` so corners stay concentric.
- Flat fills for rows and chips; the `Atmosphere` gradient is for title and featured cards only.
- `SearchField` is the one search box (visible focus border). Every text input uses `inputSize()` (never below 16px, or iOS zooms in).
- Numbers that change (time, counter) use tabular figures. Long-form pages are at most 700px wide.
- Text must survive ×1.6 at 375px: stack a row into a column rather than squeezing it; tab labels are capped to their tab.
- Mobile web baseline is in `apps/app/public/index.html`: touch-action, overscroll, no text selection on controls,
  keyboard resizing, and one `:focus-visible` ring (`--focus`, set from the theme).

## Visual restraint (avoid "AI slop")
Avoid loud multi-colour gradients, glassmorphism, neon/glow effects, emoji as icons, purple/blue SaaS palettes,
uppercase tracked labels, identical card grids, meaningless stats, stock illustrations, filler copy and English UI strings.
Subtle SVG gradients are allowed only as a surface finish: ivory-to-sage on light cards, cream-to-paper on book surfaces,
and forest-green depth on featured cards. Keep the transition broad and quiet; no glossy shine or saturated colour bands.
Use the girih lattice and mosque/mihrab line art sparingly, faded into corners and never behind dense text.
Icons: lucide, stroke 1.75, always with a Bangla label. Import from `components/icons.ts` (one file per icon).

## Wording
Write the way people talk. Common English words stay English in Bangla script: সেটিংস, লগইন, সেভ, ডিলিট, এডিট,
অ্যাড, পাবলিশ, ড্রাফট, ডাউনলোড, সার্চ, পারমিশন, নোটিশ, অ্যাকাউন্ট. Religious words stay as they are (কিতাব, বয়ান, আমল, মজলিস).
