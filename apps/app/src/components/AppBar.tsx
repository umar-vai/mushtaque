import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronLeft } from '@/components/icons';
import { useTheme } from '@/theme/ThemeProvider';
import { T } from './T';
import { TextSizeControl } from './TextSizeControl';

/** Screen header: optional back button, title + subtitle, and the text-size control. */
export function AppBar({ title, subtitle, back, leading }: { title: string; subtitle?: string; back?: boolean; leading?: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: back ? 8 : 20, paddingRight: 16, paddingTop: 8, paddingBottom: 10, marginBottom: 6, minHeight: 68, borderBottomWidth: 1, borderBottomColor: c.line }}>
      {back ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="ফিরে যান"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={({ pressed }) => ({ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: pressed ? c.surface2 : 'transparent' })}
        >
          <ChevronLeft color={c.ink} size={26} strokeWidth={1.75} />
        </Pressable>
      ) : null}
      {leading}
      <View style={{ flex: 1 }}>
        <T v="appTitle" accessibilityRole="header" numberOfLines={2}>{title}</T>
        {subtitle ? <T v="meta" tone="muted" numberOfLines={1}>{subtitle}</T> : null}
      </View>
      <TextSizeControl />
    </View>
  );
}
