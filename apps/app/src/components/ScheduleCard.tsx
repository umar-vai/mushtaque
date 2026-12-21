import { useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { ChevronDown, Clock, Landmark, MapPin } from '@/components/icons';
import type { ScheduleEvent } from '@drmushtaque/shared';
import { cardShadow, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { BN_MONTHS, BN_WEEKDAYS, bn, bnDate, bnTime } from '@/lib/bn';
import { Tap, Turn } from './Motion';
import { T } from './T';
import { Atmosphere, Domes } from './Bento';

/**
 * One majlis / travel entry: a large date block on the left (deep green for the next one, muted cream for
 * the rest), then the title, place and time from the admin-managed schedule. Nothing is invented.
 */
export function ScheduleCard({ e, highlight }: { e: ScheduleEvent; highlight?: boolean }) {
  const { c, fs, scale } = useTheme();
  const stacked = useWindowDimensions().width < 480 || scale >= 1.3;
  const [expanded, setExpanded] = useState(false);
  const d = new Date(e.startsAt);
  const time = e.endsAt ? `${bnTime(d)} – ${bnTime(new Date(e.endsAt))}` : bnTime(d);
  const icon = { color: c.primaryText, size: fs(1.1), strokeWidth: 1.75, style: { marginTop: 4 } };
  const blockFg = highlight ? c.onHero : c.ink;
  return (
    <View>
      <View
        style={[{ flexDirection: 'row', borderRadius: radius.lg, backgroundColor: c.sageSoft, borderWidth: 1, borderColor: c.line, overflow: 'hidden' }, cardShadow]}>
        <View style={{ width: 76, alignItems: 'center', justifyContent: 'center', paddingVertical: 9, paddingHorizontal: 6, overflow: 'hidden', backgroundColor: highlight ? c.hero : c.cream }}>
          <Atmosphere variant={highlight ? 'hero' : 'cream'} />
          {highlight ? <Domes color={c.onHero} height={36} /> : null}
          <T v="label" style={{ color: blockFg, textAlign: 'center' }}>{BN_WEEKDAYS[d.getDay()].replace('বার', '')}</T>
          <T v="display" style={{ color: blockFg, fontSize: fs(2.2), lineHeight: fs(2.6) }}>{bn(d.getDate())}</T>
          <T v="label" style={{ color: blockFg, textAlign: 'center' }}>{BN_MONTHS[d.getMonth()]}</T>
          <T v="label" style={{ color: blockFg, opacity: 0.85 }}>{bn(d.getFullYear())}</T>
        </View>
        <View style={{ flex: 1, flexDirection: stacked ? 'column' : 'row', alignItems: stacked ? 'stretch' : 'center', gap: 8, padding: 12 }}>
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
              <Landmark {...icon} />
              <T v="cardTitle" style={{ flex: 1, fontSize: fs(1.12) }}>{e.title}</T>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
              <MapPin {...icon} />
              <T v="meta" tone="ink2" style={{ flex: 1 }}>{e.place}</T>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
              <Clock {...icon} />
              <T v="meta" tone="ink2" style={{ flex: 1 }}>{time}</T>
            </View>
          </View>
          <Tap accessibilityRole="button" aria-expanded={expanded} accessibilityLabel={`বিস্তারিত: ${e.title}`} onPress={() => setExpanded(!expanded)}
            style={{ minHeight: 48, marginVertical: stacked ? -6 : 0, alignSelf: stacked ? 'flex-end' : 'center', justifyContent: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 12, paddingRight: 9, paddingVertical: 6, borderRadius: radius.full, backgroundColor: c.primarySoft }}>
              <T v="label" tone="primary">{expanded ? 'সংক্ষিপ্ত করুন' : 'বিস্তারিত'}</T>
              <Turn open={expanded}><ChevronDown size={16} color={c.primaryText} /></Turn>
            </View>
          </Tap>
        </View>
      </View>
      {expanded ? (
        <View style={{ padding: 16, gap: 4, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, borderRadius: radius.md, marginTop: 6 }}>
          <T v="cardTitle">{e.title}</T>
          <T v="meta">{bnDate(d)} · {time}</T>
          <T v="meta">{e.place}</T>
          {e.note ? <T>{e.note}</T> : null}
        </View>
      ) : null}
    </View>
  );
}
