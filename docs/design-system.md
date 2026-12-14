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
`AppBar`, `Screen`, `PrayerStrip`, `ScheduleCard`, `Poster`, `BayanCard`, `BookCover`, `AmalSummary`, `Empty`,
`Html` (sanitized subset renderer), `YouTubePlayer` (branded frame, YouTube attribution kept), `PdfView`.

## Motion (`components/Motion.tsx`, tokens `motion` in `packages/ui`)
The app should feel alive, never busy, and never slower. Like turning a page: short, soft landing, then still.
- **Cheap only:** animate opacity and transform. Web uses CSS keyframes/transitions (no JS per frame);
  phones use `Animated` with the native driver. No animation library (no extra bundle).
- **Only while the app opens:** `Enter` (rise/fade/scale/drawX) animates the first screen; after that, pages change
  instantly (no re-entrance, no blank frame). Nothing loops except `Placeholder` and the optional background effect.
- **Background effects** (`components/Effects`): জোনাকি, পাখি, পাতা, তারা. Off by default, chosen by the reader in
  Settings, never take touches, stop for reduced motion.
- **Feedback:** `Tap` (drop-in Pressable) sinks to 0.97 on press and springs back; `Toggle` grows selection marks
  (tab pill, active row); `Pop` bounces the zikr count; the zikr ring glides; light haptic per count on phones,
  success haptic when the target is reached.
- **Signature:** section hairlines draw outward from the gold stars; the prayer strip has a gold thread filling
  from the previous prayer to the next.
- **Reduced motion:** every primitive is a no-op when the OS asks for reduced motion (`useReducedMotion`).
- Use the primitives — never hand-roll `Animated` in screens. No parallax, no bouncing icons, no infinite pulses.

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
