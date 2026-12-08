/**
 * Design tokens — Direction A "Manuscript" (কিতাবখানা), chosen 2026-12-09.
 * Source of truth for colours, type and spacing. Components must read from here; never hard-code.
 * See docs/design-system.md for usage rules.
 */
export const palettes = {
  light: {
    bg: '#F4EEDF', surface: '#FBF7EE', surface2: '#E9E0CB', paper: '#FCF9F1',
    ink: '#1D2621', ink2: '#414C45', muted: '#5A6159',
    line: 'rgba(29,38,33,0.13)', line2: 'rgba(29,38,33,0.28)',
    primary: '#154632', primary2: '#1E5A40', primaryText: '#154632', primarySoft: '#DDE6D9', onPrimary: '#F7F1E2', danger: '#9A2B1F',
    gold: '#A8864A', goldText: '#7A5B24',
    posterBg: '#183B2C', posterFg: '#C9A962', coverInk: '#EBD9A8',
  },
  dark: {
    bg: '#111813', surface: '#18211B', surface2: '#26322A', paper: '#1C251F',
    ink: '#EEE7D4', ink2: '#C9C2AF', muted: '#A7A190',
    line: 'rgba(238,231,212,0.13)', line2: 'rgba(238,231,212,0.30)',
    primary: '#9CCBAE', primary2: '#8CC3A2', primaryText: '#9CCBAE', primarySoft: '#22382B', onPrimary: '#0F1A14', danger: '#E8907F',
    gold: '#C9A962', goldText: '#D8BC7A',
    posterBg: '#0D1F17', posterFg: '#C9A962', coverInk: '#EBD9A8',
  },
} as const;
export type ColorScheme = keyof typeof palettes;
export type Palette = { [K in keyof (typeof palettes)['light']]: string };

/** Cloth colours for generated book covers (picked by hash of the title). */
export const clothColors = ['#1F4A37', '#5B2B26', '#4F3E25', '#2D3A33', '#5A3A2C', '#36442B', '#3B3350', '#244049'] as const;

/** Font family names as registered with expo-font (see apps/app/src/app/_layout.tsx). */
export const fonts = {
  heading: 'TiroBangla_400Regular',
  body: 'HindSiliguri_400Regular',
  bodyMedium: 'HindSiliguri_500Medium',
  bodySemibold: 'HindSiliguri_600SemiBold',
  arabic: 'Amiri_400Regular',
  arabicBold: 'Amiri_700Bold',
} as const;

/** Base 18px. Sizes are multiples of the base (em), multiplied at runtime by the user's text scale. */
export const BASE_FONT = 18;
export const typeScale = {
  display: 2, displaySm: 1.55, appTitle: 1.33, section: 1.17, cardTitle: 1.06, body: 1,
  meta: 0.89, label: 0.83, arabic: 1.45, arabicLarge: 2,
} as const;
export const lineHeight = { tight: 1.25, normal: 1.6, relaxed: 1.75, arabic: 1.9 } as const;

/** User text-size steps (অ− / অ+). */
export const textScaleSteps = [0.85, 1, 1.15, 1.3, 1.4] as const;

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 7: 28, 8: 32, 10: 40, 12: 48 } as const;
export const radius = { sm: 3, md: 10, lg: 12, pill: 16, full: 999 } as const;
export const minTapTarget = 48;
/** Width at which the web layout switches from bottom tabs to a top navigation bar. */
export const desktopBreakpoint = 1024;

/**
 * Motion — calm and quick, like turning a page. Only opacity/transform are animated (GPU-cheap:
 * CSS on web, native driver on phones). Everything is skipped when the user asks for reduced motion.
 */
export const motion = {
  fast: 160,      // press feedback, toggles
  base: 320,      // things entering the screen
  slow: 600,      // ornament lines drawing, progress
  stagger: 55,    // delay between list items
  maxStagger: 8,  // items after this enter together (long lists never wait)
  rise: 12,       // px an entering item travels upward
  pressScale: 0.97,
  /** CSS easing (web) matching Easing.bezier(0.2, 0.7, 0.2, 1) on native: fast start, soft landing. */
  easeCss: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
  ease: [0.2, 0.7, 0.2, 1] as const,
} as const;
