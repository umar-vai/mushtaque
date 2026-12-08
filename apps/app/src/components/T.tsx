import { Text, type TextProps, type TextStyle } from 'react-native';
import { fonts, lineHeight, typeScale } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';

type Variant = 'display' | 'appTitle' | 'section' | 'cardTitle' | 'body' | 'bodyMedium' | 'meta' | 'label' | 'arabic' | 'arabicLarge';
type Tone = 'ink' | 'ink2' | 'muted' | 'primary' | 'gold' | 'onPrimary';

const spec: Record<Variant, { em: number; family: string; lh: number }> = {
  display: { em: typeScale.display, family: fonts.heading, lh: lineHeight.tight },
  appTitle: { em: typeScale.appTitle, family: fonts.heading, lh: lineHeight.tight },
  section: { em: typeScale.section, family: fonts.heading, lh: 1.3 },
  cardTitle: { em: typeScale.cardTitle, family: fonts.bodyMedium, lh: 1.4 },
  body: { em: typeScale.body, family: fonts.body, lh: lineHeight.normal },
  bodyMedium: { em: typeScale.body, family: fonts.bodyMedium, lh: lineHeight.normal },
  meta: { em: typeScale.meta, family: fonts.body, lh: 1.45 },
  label: { em: typeScale.label, family: fonts.bodyMedium, lh: 1.3 },
  arabic: { em: typeScale.arabic, family: fonts.arabic, lh: lineHeight.arabic },
  arabicLarge: { em: typeScale.arabicLarge, family: fonts.arabic, lh: 1.5 },
};

export function T({ v = 'body', tone = 'ink', style, ...rest }: TextProps & { v?: Variant; tone?: Tone }) {
  const { c, fs } = useTheme();
  const s = spec[v];
  const color = { ink: c.ink, ink2: c.ink2, muted: c.muted, primary: c.primaryText, gold: c.goldText, onPrimary: c.onPrimary }[tone];
  const size = fs(s.em);
  const base: TextStyle = {
    fontFamily: s.family, fontSize: size, lineHeight: Math.round(size * s.lh), color,
    ...(v.startsWith('arabic') ? { writingDirection: 'rtl', textAlign: 'right' } : null),
  };
  return <Text {...rest} style={[base, style]} />;
}
