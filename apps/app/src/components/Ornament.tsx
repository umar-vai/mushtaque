import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Star } from './Star';
import { T } from './T';
import { Enter } from './Motion';

/** Section heading: star · hairline · title · hairline · star. */
export function SectionTitle({ children, first }: { children: string; first?: boolean }) {
  const { c } = useTheme();
  // Hairlines draw outward from the stars; the title fades up between them.
  const line = (origin: 'left' | 'right') => (
    <Enter variant="drawX" style={{ flex: 1, height: 1, backgroundColor: c.gold, opacity: 0.7, transformOrigin: origin } as never} />
  );
  return (
    <View accessibilityRole="header" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: first ? 16 : 28, marginBottom: 12 }}>
      {line('right')}
      <Enter variant="scale"><Star color={c.gold} /></Enter>
      <Enter variant="rise" delay={60} style={{ flexShrink: 1 }}><T v="section" style={{ textAlign: 'center' }}>{children}</T></Enter>
      <Enter variant="scale"><Star color={c.gold} /></Enter>
      {line('left')}
    </View>
  );
}
