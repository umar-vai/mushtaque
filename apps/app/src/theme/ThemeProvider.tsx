import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { BASE_FONT, palettes, textScaleSteps, type ColorScheme, type Palette } from '@drmushtaque/ui';
import { load, save } from '@/lib/storage';

type SchemePref = 'system' | ColorScheme;
type ThemeValue = {
  c: Palette;
  scheme: ColorScheme;
  schemePref: SchemePref;
  setSchemePref: (p: SchemePref) => void;
  /** Current text scale multiplier (user setting). */
  scale: number;
  canGrow: boolean;
  canShrink: boolean;
  grow: () => void;
  shrink: () => void;
  /** Font size in px for a size expressed in em of the 18px base, scaled by the user setting. */
  fs: (em: number) => number;
};

const Ctx = createContext<ThemeValue | null>(null);
const DEFAULT_STEP = textScaleSteps.indexOf(1);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [schemePref, setPref] = useState<SchemePref>('system');
  const [step, setStep] = useState<number>(DEFAULT_STEP);

  useEffect(() => {
    load<{ schemePref?: SchemePref; step?: number }>('prefs', {}).then(p => {
      if (p.schemePref) setPref(p.schemePref);
      if (typeof p.step === 'number' && textScaleSteps[p.step]) setStep(p.step);
    });
  }, []);

  const value = useMemo<ThemeValue>(() => {
    const scheme: ColorScheme = schemePref === 'system' ? (system === 'dark' ? 'dark' : 'light') : schemePref;
    const scale = textScaleSteps[step];
    const persist = (next: { schemePref?: SchemePref; step?: number }) =>
      save('prefs', { schemePref, step, ...next });
    return {
      c: palettes[scheme],
      scheme,
      schemePref,
      setSchemePref: p => { setPref(p); persist({ schemePref: p }); },
      scale,
      canGrow: step < textScaleSteps.length - 1,
      canShrink: step > 0,
      grow: () => setStep(s => { const n = Math.min(textScaleSteps.length - 1, s + 1); persist({ step: n }); return n; }),
      shrink: () => setStep(s => { const n = Math.max(0, s - 1); persist({ step: n }); return n; }),
      fs: em => Math.round(BASE_FONT * em * scale),
    };
  }, [schemePref, step, system]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme(): ThemeValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useTheme outside ThemeProvider');
  return v;
}
