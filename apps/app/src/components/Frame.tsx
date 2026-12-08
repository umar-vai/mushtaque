import { View, type ViewProps } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

/** Double gold rule frame (outer + inner hairline, 3px apart), like a manuscript page border. */
export function Frame({ style, children, ...rest }: ViewProps) {
  const { c } = useTheme();
  return (
    <View style={{ borderWidth: 1, borderColor: c.gold, borderRadius: 3, padding: 3, margin: 1 }}>
      <View {...rest} style={[{ borderWidth: 1, borderColor: c.gold, borderRadius: 2, backgroundColor: c.surface }, style]}>
        {children}
      </View>
    </View>
  );
}
