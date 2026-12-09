/** Optional moving backgrounds, chosen in Settings. Off by default. */
export const EFFECTS = [
  { id: 'none', name: 'অফ' },
  { id: 'fireflies', name: 'জোনাকি' },
  { id: 'birds', name: 'উড়ন্ত পাখি' },
  { id: 'leaves', name: 'ঝরা পাতা' },
  { id: 'stars', name: 'তারার ঝিকিমিকি' },
] as const;
export type EffectId = (typeof EFFECTS)[number]['id'];

export const EFFECT_COUNT: Record<EffectId, number> = { none: 0, fireflies: 20, birds: 7, leaves: 12, stars: 34 };

/** One colour per effect for light and dark themes; black-and-white themes use the ink colour. */
export const effectColor = (effect: EffectId, isDark: boolean) => ({
  none: ['#000000', '#000000'],
  fireflies: ['#B07D00', '#E9F77C'],
  birds: ['#3F4B44', '#B9C2B8'],
  leaves: ['#6F8F4E', '#8FBC8B'],
  stars: ['#A8813A', '#F6E7B8'],
}[effect][isDark ? 1 : 0]);
