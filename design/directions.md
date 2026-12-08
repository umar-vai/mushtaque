# Design directions: Dr. Mushtaque universal app

Artifact (private): https://claude.ai/artifact/QX2SuBeiYF59NdmvaZf4ag
Source: `design/directions.html`

These rules apply to all three directions: Bangla-first copy and Bangla numerals. Base text is 18px, set as `font-size: calc(18px * var(--z))` with --z between 0.85 and 1.4 so the অ− / অ+ control can scale it, and every size inside is in `em`. Tap targets are at least 48px. The bottom tabs are labelled হোম · বয়ান · কিতাব · আমল · আরও. Icons are line icons only (lucide style, 1.75 stroke), with no emoji, no gradients and no glass. The logo slot is left neutral (dashed circle). All body and meta text pairs pass WCAG AA, and most pass AAA. The gold hairlines (about 2.9:1) are decoration only.

## A · Manuscript (কিতাবখানা)
Idea: a bound kitab. Ivory paper, ink green, fine double gold rule.
Signature: an 8-point star between twin hairlines on section headings.
Moment: cloth-bound covers with tooled gold borders on a shelf, and a gold-ringed tasbih counter.

| token | light | dark |
|---|---|---|
| bg | #F4EEDF | #111813 |
| surface | #FBF7EE | #18211B |
| surface-2 | #E9E0CB | #26322A |
| ink | #1D2621 | #EEE7D4 |
| ink-2 | #414C45 | #C9C2AF |
| muted | #5A6159 | #A7A190 |
| primary (bg) | #154632 | #9CCBAE |
| on-primary | #F7F1E2 | #0F1A14 |
| gold (decor) | #A8864A | #C9A962 |
| gold text | #7A5B24 | #D8BC7A |
| line | ink @ 13% | ink @ 13% |

Type: Tiro Bangla (headings, 400) · Hind Siliguri 400/500 (body) · Amiri (Arabic). Radius 10.

## B · Courtyard (মিহরাব)
Idea: a mosque courtyard. A deep green field at the top, limestone white below, and the mihrab arch framing whatever matters now.
Signature: the arch (next prayer, schedule date, video frame) edged by a thin girih tile band.
Moment: a 100-bead tasbih ring that fills in gold, and the arched next-prayer panel.

| token | light | dark |
|---|---|---|
| bg | #F7F5EF | #0A1410 |
| surface | #FFFFFF | #12201A |
| surface-2 | #E9E5DA | #1E3128 |
| ink | #132019 | #ECE6D4 |
| ink-2 | #3C4841 | #C6C1B1 |
| muted | #545E57 | #A2ABA3 |
| primary (bg) | #0D3A2B | #D9B868 |
| on-primary | #F3ECD8 | #16190F |
| field | #0D3A2B | #10301F |
| field ink / muted | #F3ECD8 / #BCC9BF | #F0E9D5 / #AFC0B3 |
| field gold | #D9B868 | #D9B868 |
| gold text (on light) | #73581E | #E2C47B |

Type: Noto Serif Bengali 600 (headings) · Noto Sans Bengali 400/500 (body) · Noto Naskh Arabic. Radius 14. The arch is `border-radius: 50% 50% r r / H H r r`.

## C · Almanac (পঞ্জিকা)
Idea: a printed Bangla almanac or newspaper timetable. Pure white, black ink, thick rules, very large numerals. The most legible of the three and the plainest.
Signature: heavy black rules over sections, and prayer times as large hanging numerals in one right-aligned column.
Moment: the timetable itself, and a huge counter numeral with a printed tally strip.

| token | light | dark |
|---|---|---|
| bg / surface | #FFFFFF | #0F0F0E |
| surface-2 | #ECEBE6 | #262624 |
| ink / rule | #111111 | #F3F1EB |
| ink-2 | #383836 | #D2CFC6 |
| muted | #565652 | #A9A69D |
| primary | #0A5A3A | #6CCB97 (text #7AD3A2) |
| on-primary | #FFFFFF | #0B140F |
| red (Friday) | #A3241C | #F08A80 |
| gold (rare) | #8A6D33 | #CDB077 |

Type: Noto Serif Bengali 700 (headings and numerals) · Hind Siliguri 400/500 (body) · Amiri (Arabic). Radius 4. Rules are 3px on sections and 6–8px on mastheads.

## Shared type scale (em of the 18px base)
2em / 1.55em display · 1.33em app title · 1.17em section · 1.06em card title · 1em body · 0.89em meta (16px) · 0.83em tab label (15px). Arabic is 1.45–2em.
