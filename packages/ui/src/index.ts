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
  /** Strict black on white: no tints, no colour. */
  white: {
    bg: '#FFFFFF', surface: '#FFFFFF', surface2: '#EDEDED', paper: '#FFFFFF',
    ink: '#000000', ink2: '#1F1F1F', muted: '#505050',
    line: 'rgba(0,0,0,0.18)', line2: 'rgba(0,0,0,0.45)',
    primary: '#000000', primary2: '#1F1F1F', primaryText: '#000000', primarySoft: '#E8E8E8', onPrimary: '#FFFFFF', danger: '#000000',
    gold: '#000000', goldText: '#1F1F1F',
    posterBg: '#000000', posterFg: '#FFFFFF', coverInk: '#FFFFFF',
  },
  /** Strict white on pure black (saves battery on OLED phones). */
  black: {
    bg: '#000000', surface: '#000000', surface2: '#1C1C1C', paper: '#000000',
    ink: '#FFFFFF', ink2: '#E4E4E4', muted: '#B4B4B4',
    line: 'rgba(255,255,255,0.22)', line2: 'rgba(255,255,255,0.50)',
    primary: '#FFFFFF', primary2: '#E4E4E4', primaryText: '#FFFFFF', primarySoft: '#262626', onPrimary: '#000000', danger: '#FFFFFF',
    gold: '#FFFFFF', goldText: '#E4E4E4',
    posterBg: '#141414', posterFg: '#FFFFFF', coverInk: '#FFFFFF',
  },
  sepia: {
    bg: '#EADBC0', surface: '#F3E8D2', surface2: '#DCC8A4', paper: '#F6EDDA',
    ink: '#2E2015', ink2: '#4C3A29', muted: '#665240',
    line: 'rgba(46,32,21,0.16)', line2: 'rgba(46,32,21,0.34)',
    primary: '#6B3A1E', primary2: '#7C4626', primaryText: '#6B3A1E', primarySoft: '#E0CBA6', onPrimary: '#FBF3E2', danger: '#8C2316',
    gold: '#9A7436', goldText: '#6E4F1B',
    posterBg: '#4A2E1C', posterFg: '#E0C183', coverInk: '#EBD9A8',
  },
  navy: {
    bg: '#0C1424', surface: '#131E33', surface2: '#223150', paper: '#16223A',
    ink: '#E9EEF8', ink2: '#C2CBDC', muted: '#98A4BB',
    line: 'rgba(233,238,248,0.13)', line2: 'rgba(233,238,248,0.30)',
    primary: '#A9C4F5', primary2: '#97B6F0', primaryText: '#A9C4F5', primarySoft: '#1F3258', onPrimary: '#0A1222', danger: '#F0998B',
    gold: '#D2B36E', goldText: '#DFC585',
    posterBg: '#08101F', posterFg: '#D2B36E', coverInk: '#EBD9A8',
  },
} as const;
export type ColorScheme = keyof typeof palettes;
export type Palette = { [K in keyof (typeof palettes)['light']]: string };
export const darkSchemes: readonly ColorScheme[] = ['dark', 'black', 'navy'];
/** Names shown in Settings. */
export const schemeNames: Record<ColorScheme, string> = {
  light: 'পাণ্ডুলিপি', sepia: 'পুরনো কাগজ', white: 'সাদা-কালো', dark: 'রাত', navy: 'নীল রাত', black: 'কালো-সাদা',
};

/** Cloth colours for generated book covers (picked by hash of the title). */
export const monoCloth = ['#111111', '#2B2B2B', '#454545', '#1E1E1E', '#383838'] as const;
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

/** User text size: the slider in Settings moves by `step`, the অ− / অ+ buttons by `jump`. */
export const textScale = { min: 0.85, max: 1.6, step: 0.05, jump: 0.15 } as const;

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
  base: 220,      // things entering the screen
  slow: 420,      // ornament lines drawing, progress
  stagger: 30,    // delay between list items
  maxStagger: 5,  // items after this enter together (long lists never wait)
  rise: 8,        // px an entering item travels upward
  pressScale: 0.97,
  /** CSS easing (web) matching Easing.bezier(0.2, 0.7, 0.2, 1) on native: fast start, soft landing. */
  easeCss: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
  ease: [0.2, 0.7, 0.2, 1] as const,
} as const;
