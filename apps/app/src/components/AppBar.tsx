import { View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { ChevronLeft } from '@/components/icons';
import { desktopBreakpoint } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { Tap } from './Motion';
import { T } from './T';
import { Atmosphere, Pattern } from './Bento';
import { TextSizeControl } from './TextSizeControl';

/** Screen header: optional back button, title + subtitle, and the text-size control (the desktop top navigation already has one). */
export function AppBar({ title, subtitle, back, leading }: { title: string; subtitle?: string; back?: boolean; leading?: React.ReactNode }) {
  const { c } = useTheme();
  const wide = useWindowDimensions().width >= desktopBreakpoint;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: wide ? 24 : 14, paddingRight: wide ? 24 : 14, paddingTop: wide ? 20 : 8, paddingBottom: wide ? 12 : 8, minHeight: 68, backgroundColor: wide ? 'transparent' : c.sageSoft, borderBottomWidth: 1, borderBottomColor: c.line, overflow: 'hidden' }}>
      {wide ? null : <><Atmosphere variant="surface" /><Pattern size={94} corner="tr" opacity={0.12} /></>}
      {back ? (
        <Tap
          accessibilityRole="button"
          accessibilityLabel="ফিরে যান"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24, backgroundColor: c.sage }}
        >
          <ChevronLeft color={c.primaryText} size={26} strokeWidth={2} />
        </Tap>
      ) : null}
      {leading}
      <View style={{ flex: 1 }}>
        <T v="appTitle" tone="primary" accessibilityRole="header" numberOfLines={2}>{title}</T>
        {subtitle ? <T v="meta" tone="muted" numberOfLines={1}>{subtitle}</T> : null}
      </View>
      {wide ? null : <TextSizeControl />}
    </View>
  );
}
