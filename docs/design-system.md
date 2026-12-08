# Design system — "Manuscript"

Chosen direction: **A · Manuscript** (see `design/directions.md`). Tokens live in `packages/ui/src/index.ts`;
never hard-code colours, fonts or sizes in screens — use `useTheme()` (`c`, `fs(em)`) from `apps/app/src/theme`.

## Idea
A well-kept kitab: warm paper, deep ink green, muted gold rules, an eight-point star as the only ornament.
Calm and respectful; it should feel printed, not "app-like".

## Principles
1. Bangla-first, readable: base 18px (`BASE_FONT`), line-height ≥1.6, text-size control অ−/অ+ in every app bar
   (steps ×0.85, ×1, ×1.15, ×1.3, ×1.4, saved per device).
2. Obvious navigation: labeled bottom tabs (হোম · বয়ান · কিতাব · আমল · আরও) on phones, top nav ≥1024px.
   Tap targets ≥48px (`minTapTarget`). No hidden gestures; every screen has a visible back button.
3. Real dark mode (palette `dark`), following the phone by default; user can force day/night in Settings.
4. WCAG AA contrast minimum. Gold is decoration only — gold text uses `goldText`.

## Colour (light)
| token | value | use |
|---|---|---|
| bg | #F4EEDF | page |
| surface / paper | #FBF7EE / #FCF9F1 | cards, reading surface |
| ink / ink2 / muted | #1D2621 / #414C45 / #5A6159 | text |
| primary / primarySoft | #154632 / #DDE6D9 | buttons, active tab, selected chips |
| gold / goldText | #A8864A / #7A5B24 | rules, star / small gold text |
| posterBg / posterFg | #183B2C / #C9A962 | bayan poster (mihrab) |
Book covers use generated cloth colours (`clothColors`), not stock images.

## Type
Headings: Tiro Bangla · Body: Hind Siliguri 400/500/600 · Arabic: Amiri (RTL, `typeScale.arabic` 1.45em).
Numbers, dates and times are shown in Bangla numerals (`lib/bn.ts`); dates show Gregorian + Bangla + Hijri.

## Components (`apps/app/src/components`)
`T` (text variants/tones), `SectionTitle` (star + hairlines), `Frame` (double gold rule), `Button`/`Chip`,
`AppBar`, `Screen`, `PrayerStrip`, `ScheduleCard`, `Poster`, `BayanCard`, `BookCover`, `AmalSummary`, `Empty`,
`Html` (sanitized subset renderer), `YouTubePlayer` (branded frame, YouTube attribution kept), `PdfView`.

## Banned ("AI slop")
Gradients, glassmorphism, glows, emoji as icons, purple/blue SaaS palettes, uppercase tracked labels,
identical card grids, meaningless stats, stock illustrations, filler copy, English UI strings.
Icons: lucide, stroke 1.75, always with a Bangla label.
