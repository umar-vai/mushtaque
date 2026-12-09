import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Clock } from '@/components/icons';
import { useTheme } from '@/theme/ThemeProvider';
import { prayerDay } from '@/lib/prayer';
import { usePlace } from '@/lib/places';
import { bn, bnTime } from '@/lib/bn';
import { T } from './T';
import { Enter } from './Motion';

/** Five prayer times between gold rules; the next prayer is filled ink-green. Recomputes every minute. */
export function PrayerStrip() {
  const { c, fs } = useTheme();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 60_000); return () => clearInterval(t); }, []);
  const place = usePlace();
  const { list, next, minutesLeft, progress } = prayerDay(now, place);
  const h = Math.floor(minutesLeft / 60), m = minutesLeft % 60;
  const left = h ? `আর ${bn(h)} ঘণ্টা ${bn(m)} মিনিট` : `আর ${bn(m)} মিনিট`;
  return (
    <View>
      <View accessibilityRole="list" accessibilityLabel="আজকের নামাজের সময়" style={{ flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.gold, marginTop: 4 }}>
        {list.map((p, i) => {
          const on = p.key === next.key && p.time.toDateString() === next.time.toDateString();
          return (
            <View key={p.key} accessibilityLabel={`${p.name} ${bnTime(p.time)}`}
              style={{ flex: 1, alignItems: 'center', paddingVertical: 10, borderLeftWidth: i ? 1 : 0, borderLeftColor: c.line }}>
              {on ? <Enter variant="fade" duration={500} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: c.primary }} /> : null}
              <T v="meta" style={{ color: on ? c.onPrimary : c.ink2 }}>{p.name}</T>
              <T v="bodyMedium" style={{ fontSize: fs(1.11), color: on ? c.onPrimary : c.ink, fontVariant: ['tabular-nums'] }}>{bnTime(p.time)}</T>
            </View>
          );
        })}
      </View>
      {/* Time until the next prayer, as a gold thread that fills from the previous prayer. */}
      <View aria-hidden style={{ height: 2, backgroundColor: c.line }}>
        <Enter variant="drawX" delay={200} style={{ height: 2, width: `${Math.round(progress * 1000) / 10}%`, backgroundColor: c.gold, transformOrigin: 'left' } as never} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
        <Clock color={c.muted} size={fs(1.2)} strokeWidth={1.75} />
        <T tone="ink2">পরবর্তী <T v="bodyMedium">{next.name} {bnTime(next.time)}</T> · {left}</T>
      </View>
    </View>
  );
}
