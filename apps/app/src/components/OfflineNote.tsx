import { View } from 'react-native';
import { WifiOff } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Enter } from './Motion';
import { T } from './T';

/** Shown when a screen is displaying its saved copy because the network failed. */
export function OfflineNote({ show }: { show: boolean }) {
  const { c, fs } = useTheme();
  if (!show) return null;
  return (
    <Enter variant="fade">
      <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: 8, alignItems: 'center', paddingVertical: 8 }}>
        <WifiOff color={c.muted} size={fs(1)} strokeWidth={1.75} />
        <T v="meta" tone="muted" style={{ flex: 1 }}>ইন্টারনেট নেই · আগে নামানো লেখা দেখানো হচ্ছে</T>
      </View>
    </Enter>
  );
}
