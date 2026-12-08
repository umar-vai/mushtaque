/**
 * Design tokens — PROVISIONAL. Replaced once a design direction is chosen
 * (see docs/design-system.md). Components must read from here, never hard-code colors/sizes.
 */
export const colors = {
  light: { bg: '#F6F1E7', surface: '#FFFDF8', ink: '#1E2A22', inkMuted: '#5B665E', primary: '#1F4D3A', accent: '#A77B2E', border: '#E2D8C6' },
  dark: { bg: '#121714', surface: '#1A211C', ink: '#EDE7DA', inkMuted: '#A9B2AA', primary: '#7FB79A', accent: '#D2A85A', border: '#2C352F' },
} as const;

/** Elderly-friendly scale. `textScale` (1, 1.15, 1.3) multiplies these at runtime. */
export const fontSize = { xs: 14, sm: 16, base: 18, lg: 21, xl: 25, '2xl': 30, '3xl': 36 } as const;
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48 } as const;
export const radius = { sm: 6, md: 10, lg: 16 } as const;
export const minTapTarget = 48;
export const fonts = { heading: 'TiroBangla', body: 'NotoSansBengali', arabic: 'Amiri' } as const;
export type ColorScheme = keyof typeof colors;
