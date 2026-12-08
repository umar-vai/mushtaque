import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Megaphone, X } from 'lucide-react-native';
import { minTapTarget, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { useApi } from '@/lib/api';
import { load, save } from '@/lib/storage';
import { bnDate } from '@/lib/bn';
import { Enter, Tap } from './Motion';
import { T } from './T';

type Notice = { id: number; title: string; body: string; createdAt: string };
const KEY = 'notices.dismissed';

/** Latest notice from the office (admin → ঘোষণা) at the top of home. "বন্ধ করুন" hides it on this device. */
export function NoticeBanner() {
  const { c, fs } = useTheme();
  const { data } = useApi<{ items: Notice[] }>('/notices');
  const [dismissed, setDismissed] = useState<number[] | null>(null);
  useEffect(() => { load<number[]>(KEY, []).then(setDismissed); }, []);
  const n = dismissed ? data?.items.find(x => !dismissed.includes(x.id)) : undefined;
  if (!n) return null;
  const close = () => { const next = [...dismissed!, n.id].slice(-50); setDismissed(next); save(KEY, next); };
  return (
    <Enter key={n.id} variant="rise" style={{ marginTop: 8, marginBottom: 4 }}>
      <View accessibilityRole="alert" style={{ flexDirection: 'row', gap: 12, padding: 14, paddingRight: 4, borderRadius: radius.md, backgroundColor: c.primarySoft, borderLeftWidth: 4, borderLeftColor: c.primary }}>
        <Megaphone color={c.primaryText} size={fs(1.3)} strokeWidth={1.75} style={{ marginTop: 3 }} />
        <View style={{ flex: 1, gap: 2 }}>
          <T v="bodyMedium" tone="primary">{n.title}</T>
          <T tone="ink2">{n.body}</T>
          <T v="label" tone="muted">ঘোষণা · {bnDate(new Date(n.createdAt), { weekday: false })}</T>
        </View>
        <Tap accessibilityRole="button" accessibilityLabel="ঘোষণাটি বন্ধ করুন" onPress={close}
          style={{ width: minTapTarget, height: minTapTarget, alignItems: 'center', justifyContent: 'center' }}>
          <X color={c.ink2} size={fs(1.2)} strokeWidth={1.75} />
        </Tap>
      </View>
    </Enter>
  );
}
