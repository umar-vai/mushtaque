import { View } from 'react-native';
import { Clock, Landmark, MapPin } from '@/components/icons';
import type { ScheduleEvent } from '@drmushtaque/shared';
import { cardShadow, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { BN_MONTHS, BN_WEEKDAYS, bn, bnTime } from '@/lib/bn';
import { T } from './T';
import { Atmosphere, Domes } from './Bento';

/**
 * One majlis / travel entry: a large date block on the left (deep green for the next one, muted cream for
 * the rest), then the title, place and time from the admin-managed schedule. Nothing is invented.
 */
export function ScheduleCard({ e, highlight }: { e: ScheduleEvent; highlight?: boolean }) {
  const { c, fs } = useTheme();
  const d = new Date(e.startsAt);
  const icon = { color: c.primaryText, size: fs(1.1), strokeWidth: 1.75, style: { marginTop: 4 } };
  const blockFg = highlight ? c.onHero : c.ink;
  return (
    <View accessible accessibilityLabel={`${BN_WEEKDAYS[d.getDay()]}, ${bn(d.getDate())} ${BN_MONTHS[d.getMonth()]}: ${e.title}, ${e.place}, ${e.note ?? bnTime(d)}`}
      style={[{ flexDirection: 'row', borderRadius: radius.lg, backgroundColor: c.sageSoft, borderWidth: 1, borderColor: c.line, overflow: 'hidden' }, cardShadow]}>
      <Atmosphere variant="sage" />
      <View style={{ width: 86, alignItems: 'center', justifyContent: 'center', paddingVertical: 14, paddingHorizontal: 6, overflow: 'hidden', backgroundColor: highlight ? c.hero : c.cream }}>
        <Atmosphere variant={highlight ? 'hero' : 'cream'} />
        {highlight ? <Domes color={c.onHero} height={36} /> : null}
        <T v="label" style={{ color: blockFg, textAlign: 'center' }}>{BN_WEEKDAYS[d.getDay()].replace('বার', '')}</T>
        <T v="display" style={{ color: blockFg, fontSize: fs(2.2), lineHeight: fs(2.6) }}>{bn(d.getDate())}</T>
        <T v="label" style={{ color: blockFg, textAlign: 'center' }}>{BN_MONTHS[d.getMonth()]}</T>
        <T v="label" style={{ color: blockFg, opacity: 0.85 }}>{bn(d.getFullYear())}</T>
      </View>
      <View style={{ flex: 1, gap: 4, padding: 14 }}>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
          <Landmark {...icon} />
          <T v="cardTitle" style={{ flex: 1, fontSize: fs(1.12) }}>{e.title}</T>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
          <MapPin {...icon} />
          <T tone="ink2" style={{ flex: 1 }}>{e.place}</T>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
          <Clock {...icon} />
          <T tone="ink2" style={{ flex: 1 }}>{e.note ?? bnTime(d)}</T>
        </View>
      </View>
    </View>
  );
}
