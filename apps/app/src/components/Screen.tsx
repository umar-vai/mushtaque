import { ScrollView, View, useWindowDimensions, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { desktopBreakpoint } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';

/** Page container: theme background, safe-area top, readable max width on wide screens. */
export function Screen({ header, children, maxWidth = 760, scroll = true, contentStyle, footer }: {
  header?: React.ReactNode; children: React.ReactNode; maxWidth?: number; scroll?: boolean; contentStyle?: ScrollViewProps['contentContainerStyle']; footer?: React.ReactNode;
}) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= desktopBreakpoint;
  const inner = { width: '100%' as const, maxWidth, alignSelf: 'center' as const };
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: wide ? 0 : insets.top }}>
      {header ? <View style={inner}>{header}</View> : null}
      {scroll ? (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={[{ paddingHorizontal: 20, paddingBottom: 40 }, inner, contentStyle]}>
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1, paddingHorizontal: 20 }, inner]}>{children}</View>
      )}
      {footer}
    </View>
  );
}
