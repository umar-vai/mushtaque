import { Pressable, View } from 'react-native';
import { fonts, minTapTarget, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { Text } from 'react-native';

/** অ− / অ+ — always visible in the app bar so older readers can enlarge text without hunting in settings. */
export function TextSizeControl() {
  const { c, grow, shrink, canGrow, canShrink } = useTheme();
  const btn = (label: string, size: number, onPress: () => void, enabled: boolean, a11y: string, first: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={{ disabled: !enabled }}
      disabled={!enabled}
      onPress={onPress}
      style={({ pressed }) => ({
        width: minTapTarget, height: minTapTarget, alignItems: 'center', justifyContent: 'center',
        borderLeftWidth: first ? 0 : 1, borderLeftColor: c.line, backgroundColor: pressed ? c.surface2 : 'transparent', opacity: enabled ? 1 : 0.4,
      })}
    >
      <Text style={{ fontFamily: fonts.heading, fontSize: size, color: c.ink, lineHeight: size * 1.2 }}>{label}</Text>
    </Pressable>
  );
  return (
    <View accessibilityRole="toolbar" accessibilityLabel="লেখার আকার" style={{ flexDirection: 'row', borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, overflow: 'hidden' }}>
      {btn('অ', 16, shrink, canShrink, 'লেখা ছোট করুন', true)}
      {btn('অ', 24, grow, canGrow, 'লেখা বড় করুন', false)}
    </View>
  );
}
