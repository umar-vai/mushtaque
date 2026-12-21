import { ScrollView, View, useWindowDimensions, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bento, desktopBreakpoint } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { Atmosphere } from './Bento';

/** Page container: theme background, safe-area top, readable max width on wide screens. */
export function Screen({ header, children, maxWidth = 760, scroll = true, contentStyle, footer, scrollRef }: {
  header?: React.ReactNode; children: React.ReactNode; maxWidth?: number; scroll?: boolean; contentStyle?: ScrollViewProps['contentContainerStyle']; footer?: React.ReactNode; scrollRef?: React.Ref<React.ComponentRef<typeof ScrollView>>;
}) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= desktopBreakpoint;
  const inner = { width: '100%' as const, maxWidth, alignSelf: 'center' as const };
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: wide ? 0 : insets.top }}>
      <Atmosphere variant="page" opacity={0.48} />
      {header ? <View style={inner}>{header}</View> : null}
      {scroll ? (
        <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={[{ paddingHorizontal: wide ? 24 : bento.pad, paddingTop: wide ? 20 : 10, paddingBottom: 32 }, inner, contentStyle]}>
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1, paddingHorizontal: wide ? 24 : bento.pad, paddingTop: 10 }, inner]}>{children}</View>
      )}
      {footer}
    </View>
  );
}
