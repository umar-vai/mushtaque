import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { BASE_FONT, darkSchemes, palettes, textScale, type ColorScheme, type Palette } from '@drmushtaque/ui';
import type { EffectId } from '@/lib/effects';
import { load, save } from '@/lib/storage';
import { DEFAULT_FONT, fontChoice, loadFontChoice, type Families } from './fontChoices';

type SchemePref = 'system' | ColorScheme;
export type Prefs = { schemePref: SchemePref; scale: number; font: string; effect: EffectId };
type ThemeValue = {
  c: Palette;
  isDark: boolean;
  /** Pure black-and-white theme. */
  mono: boolean;
  effect: EffectId;
  setEffect: (e: EffectId) => void;
  schemePref: SchemePref;
  setSchemePref: (p: SchemePref) => void;
  /** Current text scale multiplier (user setting). */
  scale: number;
  setScale: (v: number) => void;
  canGrow: boolean;
  canShrink: boolean;
  grow: () => void;
  shrink: () => void;
  /** Font size in px for a size expressed in em of the 18px base, scaled by the user setting. */
  fs: (em: number) => number;
  /** Bangla font families of the chosen font. */
  f: Families;
  font: string;
  /** Downloads the font first, so the screen never flashes a fallback. Rejects when offline. */
  setFont: (id: string) => Promise<void>;
};

const Ctx = createContext<ThemeValue | null>(null);

const clampScale = (v: number) => Math.round(Math.min(textScale.max, Math.max(textScale.min, v)) * 100) / 100;

/** Read once before the app draws, so it never starts in one theme and jumps to another. */
export async function loadPrefs(): Promise<Prefs> {
  const p = await load<Partial<Prefs> & { step?: number }>('prefs', {});
  const font = fontChoice(p.font).id;
  if (font !== DEFAULT_FONT.id) await loadFontChoice(font).catch(() => {});
  // `step` is the old five-step setting.
  const scale = typeof p.scale === 'number' ? p.scale : [0.85, 1, 1.15, 1.3, 1.4][p.step ?? 1] ?? 1;
  const schemePref = p.schemePref === 'system' || (p.schemePref && Object.hasOwn(palettes, p.schemePref)) ? p.schemePref : 'light';
  return { schemePref, scale: clampScale(scale), font, effect: p.effect ?? 'none' };
}

export function ThemeProvider({ initial, children }: { initial: Prefs; children: ReactNode }) {
  const system = useColorScheme();
  const [prefs, setPrefs] = useState<Prefs>(initial);

  const value = useMemo<ThemeValue>(() => {
    const { schemePref, scale, font, effect } = prefs;
    const scheme: ColorScheme = schemePref === 'system' ? (system === 'dark' ? 'dark' : 'light') : schemePref;
    const update = (change: (p: Prefs) => Partial<Prefs>) => {
      setPrefs(p => { const next = { ...p, ...change(p) }; save('prefs', next); return next; });
    };
    return {
      c: palettes[scheme],
      isDark: darkSchemes.includes(scheme),
      mono: scheme === 'white' || scheme === 'black',
      effect,
      setEffect: v => update(() => ({ effect: v })),
      schemePref,
      setSchemePref: v => update(() => ({ schemePref: v })),
      scale,
      setScale: v => update(() => ({ scale: clampScale(v) })),
      canGrow: scale < textScale.max,
      canShrink: scale > textScale.min,
      grow: () => update(p => ({ scale: clampScale(p.scale + textScale.jump) })),
      shrink: () => update(p => ({ scale: clampScale(p.scale - textScale.jump) })),
      fs: em => Math.round(BASE_FONT * em * scale),
      f: fontChoice(font).families,
      font,
      setFont: async id => { await loadFontChoice(id); update(() => ({ font: id })); },
    };
  }, [prefs, system]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme(): ThemeValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useTheme outside ThemeProvider');
  return v;
}
