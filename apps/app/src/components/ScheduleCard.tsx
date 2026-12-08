import { View } from 'react-native';
import { Clock, MapPin } from 'lucide-react-native';
import type { ScheduleEvent } from '@drmushtaque/shared';
import { useTheme } from '@/theme/ThemeProvider';
import { BN_MONTHS, BN_WEEKDAYS, bn, bnTime } from '@/lib/bn';
import { Frame } from './Frame';
import { T } from './T';

export function ScheduleCard({ e }: { e: ScheduleEvent }) {
  const { c, fs } = useTheme();
  const d = new Date(e.startsAt);
  const icon = { color: c.muted, size: fs(1.15), strokeWidth: 1.75 };
  return (
    <Frame style={{ flexDirection: 'row', gap: 16, padding: 16 }}>
      <View style={{ minWidth: 76, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderRightColor: c.line, paddingRight: 14 }}>
        <T v="display" tone="primary" style={{ fontSize: fs(2.2), lineHeight: fs(2.4) }}>{bn(d.getDate())}</T>
        <T v="label" tone="ink2">{BN_MONTHS[d.getMonth()]}</T>
        <T v="label" tone="ink2">{BN_WEEKDAYS[d.getDay()]}</T>
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <T v="cardTitle">{e.title}</T>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
          <Clock {...icon} style={{ marginTop: 4 }} />
          <T tone="ink2" style={{ flex: 1 }}>{e.note ?? bnTime(d)}</T>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
          <MapPin {...icon} style={{ marginTop: 4 }} />
          <T tone="ink2" style={{ flex: 1 }}>{e.place}</T>
        </View>
      </View>
    </Frame>
  );
}
