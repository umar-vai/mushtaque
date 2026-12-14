import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Star } from './Star';
import { T } from './T';
import { Enter } from './Motion';

/** Section heading (Islamic Bento): green star · title · a hairline that draws out to the right. */
export function SectionTitle({ children, first }: { children: string; first?: boolean }) {
  const { c } = useTheme();
  return (
    <View accessibilityRole="header" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: first ? 12 : 24, marginBottom: 10 }}>
      <Enter variant="scale"><Star color={c.primaryText} size={18} /></Enter>
      <Enter variant="rise" delay={60} style={{ flexShrink: 1 }}><T v="section" tone="primary">{children}</T></Enter>
      <Enter variant="drawX" style={{ flex: 1, height: 1, backgroundColor: c.gold, opacity: 0.7, transformOrigin: 'left' } as never} />
    </View>
  );
}
