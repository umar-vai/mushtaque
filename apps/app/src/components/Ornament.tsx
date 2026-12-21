import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Star } from './Star';
import { T } from './T';

/** Section heading (Islamic Bento): green star · title · a gold hairline. Still: it is on every page. */
export function SectionTitle({ children, first }: { children: string; first?: boolean }) {
  const { c } = useTheme();
  return (
    <View accessibilityRole="header" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: first ? 4 : 28, marginBottom: 12 }}>
      <Star color={c.goldText} size={19} />
      <T v="section" tone="primary" style={{ flexShrink: 1 }}>{children}</T>
      <View style={{ flex: 1, minWidth: 16, height: 1, backgroundColor: c.gold, opacity: 0.7 }} />
    </View>
  );
}
