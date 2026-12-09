import { View, type ViewProps } from 'react-native';
import { radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';

export function Card({ style, ...rest }: ViewProps) {
  const { c } = useTheme();
  return <View {...rest} style={[{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, borderRadius: radius.md, padding: 16, gap: 12 }, style]} />;
}
