import { View } from 'react-native';
import { router } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { useAmal } from '@/lib/amal';
import { bn } from '@/lib/bn';
import { Button } from './Button';
import { T } from './T';

export function AmalSummary({ count = 3 }: { count?: number }) {
  const { c, fs } = useTheme();
  const { items, doneCount } = useAmal();
  return (
    <View style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, borderRadius: radius.md, padding: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 8 }}>
        <T v="display" style={{ fontSize: fs(1.8), lineHeight: fs(2) }}>{bn(doneCount)}</T>
        <T tone="ink2">/ {bn(items.length)} সম্পন্ন · আজকের আমল</T>
      </View>
      {items.slice(0, count).map((a, i) => {
        const pct = Math.min(100, Math.round((a.count / a.target) * 100));
        return (
          <View key={a.id} style={{ paddingVertical: 10, borderBottomWidth: i < count - 1 ? 1 : 0, borderBottomColor: c.line, gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <T tone={a.done ? 'primary' : 'ink'}>{a.title}</T>
              <T tone="ink2" style={{ fontVariant: ['tabular-nums'] }}>{bn(a.count)}/{bn(a.target)}</T>
            </View>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: c.surface2, overflow: 'hidden' }}>
              <View style={{ width: `${pct}%`, height: '100%', backgroundColor: c.primary2, borderRadius: 3 }} />
            </View>
          </View>
        );
      })}
      <View style={{ marginTop: 14 }}>
        <Button label="যিকির চালিয়ে যান" icon={<Sparkles color={c.onPrimary} size={fs(1.2)} strokeWidth={1.75} />} onPress={() => router.push('/amal')} />
      </View>
    </View>
  );
}
