import { Platform, Text, type TextProps, type TextStyle } from 'react-native';
import { fonts, lineHeight, typeScale } from '@drmushtaque/ui';
import type { Families } from '@/theme/fontChoices';
import { useTheme } from '@/theme/ThemeProvider';

type Variant = 'display' | 'appTitle' | 'section' | 'cardTitle' | 'body' | 'bodyMedium' | 'meta' | 'label' | 'arabic' | 'arabicLarge';
type Tone = 'ink' | 'ink2' | 'muted' | 'primary' | 'gold' | 'onPrimary';

/** `family` is a role in the reader's chosen Bangla font; Arabic always uses Amiri. */
const spec: Record<Variant, { em: number; family: keyof Families | 'arabic'; lh: number }> = {
  display: { em: typeScale.display, family: 'heading', lh: lineHeight.tight },
  appTitle: { em: typeScale.appTitle, family: 'heading', lh: lineHeight.tight },
  section: { em: typeScale.section, family: 'heading', lh: 1.3 },
  cardTitle: { em: typeScale.cardTitle, family: 'heading', lh: 1.48 },
  body: { em: typeScale.body, family: 'body', lh: lineHeight.normal },
  bodyMedium: { em: typeScale.body, family: 'bodyMedium', lh: lineHeight.normal },
  meta: { em: typeScale.meta, family: 'body', lh: 1.45 },
  label: { em: typeScale.label, family: 'bodyMedium', lh: 1.3 },
  arabic: { em: typeScale.arabic, family: 'arabic', lh: lineHeight.arabic },
  arabicLarge: { em: typeScale.arabicLarge, family: 'arabic', lh: 1.5 },
};

export function T({ v = 'body', tone = 'ink', style, ...rest }: TextProps & { v?: Variant; tone?: Tone }) {
  const { c, fs, f } = useTheme();
  const s = spec[v];
  const color = { ink: c.ink, ink2: c.ink2, muted: c.muted, primary: c.primaryText, gold: c.goldText, onPrimary: c.onPrimary }[tone];
  const size = fs(s.em);
  const base: TextStyle = {
    fontFamily: s.family === 'arabic' ? fonts.arabic : f[s.family], fontSize: size, ...(Platform.OS === 'web' && s.family === 'heading' && f.heading !== f.bodySemibold ? { fontWeight: '600' } : null), lineHeight: Math.round(size * s.lh), color,
    ...(v.startsWith('arabic') ? { writingDirection: 'rtl', textAlign: 'right' } : null),
  };
  return <Text {...rest} style={[base, style]} />;
}
