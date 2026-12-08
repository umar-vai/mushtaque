import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Star } from './Star';
import { T } from './T';

/** Section heading: star · hairline · title · hairline · star. */
export function SectionTitle({ children, first }: { children: string; first?: boolean }) {
  const { c } = useTheme();
  const line = <View style={{ flex: 1, height: 1, backgroundColor: c.gold, opacity: 0.7 }} />;
  return (
    <View accessibilityRole="header" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: first ? 16 : 28, marginBottom: 12 }}>
      {line}
      <Star color={c.gold} />
      <T v="section" style={{ flexShrink: 1, textAlign: 'center' }}>{children}</T>
      <Star color={c.gold} />
      {line}
    </View>
  );
}
