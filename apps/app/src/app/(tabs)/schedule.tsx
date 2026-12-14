import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { CalendarDays, ChevronLeft, ChevronRight, MapPin } from '@/components/icons';
import { cardShadow, minTapTarget, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { useApi, type ScheduleResponse } from '@/lib/api';
import { BN_MONTHS, BN_WEEKDAYS, bn, bnDate, bnTime } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { Atmosphere, Domes, GlobalHeader, PageHero, Pattern, Pill } from '@/components/Bento';
import { ScheduleCard } from '@/components/ScheduleCard';
import { SectionTitle } from '@/components/Ornament';
import { Empty } from '@/components/Empty';
import { T } from '@/components/T';
import { Enter, Tap } from '@/components/Motion';

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const startOfWeek = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - x.getDay()); return x; };

/** Seven days with a dot under the days that have a majlis. Tapping such a day shows only that day. */
function WeekStrip({ days, selected, onSelect }: { days: Set<string>; selected: string | null; onSelect: (k: string | null) => void }) {
  const { c, fs } = useTheme();
  const [start, setStart] = useState(() => startOfWeek(new Date()));
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  const shift = (n: number) => { const d = new Date(start); d.setDate(d.getDate() + n * 7); setStart(d); };
  const today = dayKey(new Date());
  const arrow = (label: string, n: number, Icon: typeof ChevronLeft) => (
    <Tap accessibilityRole="button" accessibilityLabel={label} onPress={() => shift(n)}
      style={{ width: minTapTarget, height: minTapTarget, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: c.sage }}>
      <Icon color={c.primaryText} size={fs(1.2)} strokeWidth={2} />
    </Tap>
  );
  return (
    <View style={[{ padding: 12, borderRadius: radius.xl, backgroundColor: c.sageSoft, borderWidth: 1, borderColor: c.line, gap: 10, overflow: 'hidden' }, cardShadow]}>
      <Atmosphere variant="sage" opacity={0.78} />
      <Pattern size={100} corner="tr" opacity={0.08} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <CalendarDays color={c.primaryText} size={fs(1.4)} strokeWidth={1.75} />
        <T v="cardTitle" style={{ flex: 1 }}>{BN_MONTHS[week[3].getMonth()]} {bn(week[3].getFullYear())}</T>
        {arrow('আগের সপ্তাহ', -1, ChevronLeft)}
        {arrow('পরের সপ্তাহ', 1, ChevronRight)}
      </View>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {week.map(d => {
          const k = dayKey(d);
          const has = days.has(k);
          const on = selected === k;
          const fg = on ? c.onHero : c.ink;
          return (
            <Tap key={k} accessibilityRole="button" accessibilityState={{ selected: on, disabled: !has }}
              accessibilityLabel={`${BN_WEEKDAYS[d.getDay()]} ${bn(d.getDate())} ${BN_MONTHS[d.getMonth()]}${has ? ', মজলিস আছে' : ''}`}
              onPress={() => has && onSelect(on ? null : k)}
              style={{ flex: 1, minHeight: 64, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingVertical: 6,
                backgroundColor: on ? c.hero : c.surface, borderWidth: 1, borderColor: k === today && !on ? c.primary : c.line }}>
              <T v="label" numberOfLines={1} style={{ color: fg, fontSize: fs(0.7) }}>{BN_WEEKDAYS[d.getDay()].replace('বার', '')}</T>
              <T v="cardTitle" style={{ color: fg }}>{bn(d.getDate())}</T>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: has ? (on ? c.onHero : c.primary) : 'transparent' }} />
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

export default function Schedule() {
  const { c, fs } = useTheme();
  const { data, loading } = useApi<ScheduleResponse>('/schedule');
  const items = data?.items ?? [];
  const [day, setDay] = useState<string | null>(null);
  const days = useMemo(() => new Set(items.map(e => dayKey(new Date(e.startsAt)))), [items]);
  const next = items[0];
  const nd = next ? new Date(next.startsAt) : null;
  const shown = day ? items.filter(e => dayKey(new Date(e.startsAt)) === day) : items;

  return (
    <Screen header={<GlobalHeader />} contentStyle={{ gap: 12 }}>
      <PageHero title="সফরসূচি ও মজলিস" subtitle="হযরতের আগামী মজলিস ও সফর" Icon={CalendarDays} />
      {/* Next majlis, deep green. */}
      <View style={[{ padding: 18, gap: 8, borderRadius: radius.xl, backgroundColor: c.hero, borderWidth: 1, borderColor: c.heroDeep, overflow: 'hidden' }, cardShadow]}>
        <Atmosphere variant="hero" />
        <Pattern size={136} corner="tr" opacity={0.09} />
        <Domes color={c.onHero} height={60} />
        <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.cream, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 4 }}>
          <CalendarDays color={c.primaryText} size={fs(1.1)} strokeWidth={1.75} />
          <T v="bodyMedium" style={{ color: c.ink }}>পরবর্তী মজলিস</T>
        </View>
        {next && nd ? (
          <>
            <T v="appTitle" style={{ color: c.onHero, fontSize: fs(1.4), lineHeight: fs(1.9) }}>{next.title}</T>
            <T style={{ color: c.onHero }}>{bnDate(nd)} · {next.note ?? bnTime(nd)}</T>
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <MapPin color={c.onHero} size={fs(1.05)} strokeWidth={1.75} />
              <T style={{ color: c.onHero, flex: 1 }}>{next.place}</T>
            </View>
          </>
        ) : (
          <T v="appTitle" style={{ color: c.onHero, fontSize: fs(1.5), lineHeight: fs(2) }}>নতুন সফরসূচি শীঘ্রই</T>
        )}
      </View>

      {items.length ? <WeekStrip days={days} selected={day} onSelect={setDay} /> : null}

      <SectionTitle>আসন্ন সফরসূচি ও মজলিস</SectionTitle>
      {day ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pill label={`${bn(shown.length)}টি মজলিস এই দিনে`} bg={c.primarySoft} fg={c.primaryText} />
          <Tap accessibilityRole="button" onPress={() => setDay(null)} style={{ minHeight: minTapTarget, justifyContent: 'center', paddingHorizontal: 8 }}>
            <T v="bodyMedium" tone="primary">সব দেখুন</T>
          </Tap>
        </View>
      ) : null}
      {!loading && !items.length ? <Empty title="নতুন সফরসূচি শীঘ্রই" body="তারিখ নির্ধারিত হলে এখানে জানানো হবে।" /> : null}
      <View style={{ gap: 12 }}>{shown.map((e, i) => <Enter key={e.id} index={i}><ScheduleCard e={e} highlight={e.id === next?.id} /></Enter>)}</View>
    </Screen>
  );
}
