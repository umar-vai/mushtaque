import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Placeholder } from './Motion';

/** Page-shaped grey lines while content that is not on the device yet arrives. */
export function Loading() {
  const { c, fs } = useTheme();
  return (
    <View accessibilityLabel="লোড হচ্ছে" style={{ gap: fs(0.8), paddingTop: 16 }}>
      {[60, 100, 94, 100, 82, 97, 45].map((w, i) => (
        <Placeholder key={i} style={{ width: `${w}%`, height: i ? fs(0.9) : fs(1.4), borderRadius: 4, backgroundColor: c.surface2 }} />
      ))}
    </View>
  );
}
