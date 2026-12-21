import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, MapPin } from '@/components/icons';
import { cardShadow, minTapTarget, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { useApi, type ScheduleResponse } from '@/lib/api';
import { BN_MONTHS, BN_WEEKDAYS, bn, bnDate, bnTime } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { Atmosphere, Domes, GlobalHeader, PageHero, Pattern } from '@/components/Bento';
import { ScheduleCard } from '@/components/ScheduleCard';
import { SectionTitle } from '@/components/Ornament';
import { Empty } from '@/components/Empty';
import { T } from '@/components/T';
import { Enter, Tap, Turn } from '@/components/Motion';

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const startOfWeek = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };

/** Seven days with a dot under the days that have a majlis. Tapping such a day shows only that day. */
function WeekStrip({ days, dates, selected, onSelect }: { days: Set<string>; dates: Date[]; selected: string | null; onSelect: (k: string | null) => void }) {
  const { c, fs } = useTheme();
  const [monthsOpen, setMonthsOpen] = useState(false);
  const [start, setStart] = useState(() => startOfWeek(new Date()));
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  const shift = (n: number) => { const d = new Date(start); d.setDate(d.getDate() + n * 7); setStart(d); onSelect(null); };
  const today = dayKey(new Date());
  const monthLabel = (d: Date) => `${BN_MONTHS[d.getMonth()]} ${bn(d.getFullYear())}`;
  const months = new Map<string, Date>();
  for (const date of [new Date(), ...dates]) {
    const label = monthLabel(date);
    if (!months.has(label)) months.set(label, date);
  }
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
        <Tap accessibilityRole="button" aria-expanded={monthsOpen} accessibilityLabel="মাস বাছুন" onPress={() => setMonthsOpen(!monthsOpen)} style={{ flex: 1, minWidth: 0, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <CalendarDays color={c.primaryText} size={23} strokeWidth={2} />
          <T v="cardTitle" style={{ flexShrink: 1 }}>{monthLabel(week[3])}</T>
          <Turn open={monthsOpen}><ChevronDown color={c.primaryText} size={18} /></Turn>
        </Tap>
        {arrow('আগের সপ্তাহ', -1, ChevronLeft)}
        {arrow('পরের সপ্তাহ', 1, ChevronRight)}
      </View>
      {monthsOpen ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {[...months].map(([label, date]) => (
            <Tap key={label} accessibilityRole="button" onPress={() => { setStart(startOfWeek(date)); setMonthsOpen(false); onSelect(null); }}
              style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 14, borderRadius: radius.inner, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }}>
              <T v="label">{label}</T>
            </Tap>
          ))}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {week.map(d => {
          const k = dayKey(d);
          const has = days.has(k);
          const on = selected === k;
          const highlighted = on || (!selected && k === today);
          const fg = highlighted ? c.onHero : c.ink;
          return (
            <Tap key={k} accessibilityRole="button" aria-pressed={on}
              accessibilityLabel={`${BN_WEEKDAYS[d.getDay()]} ${bn(d.getDate())} ${BN_MONTHS[d.getMonth()]}${has ? ', মজলিস আছে' : ''}`}
              onPress={() => onSelect(on ? null : k)}
              style={{ flex: 1, minWidth: 0, minHeight: 58, borderRadius: radius.inner, alignItems: 'center', justifyContent: 'center', paddingVertical: 6,
                backgroundColor: highlighted ? c.hero : c.surface, borderWidth: 1, borderColor: c.line }}>
              <T v="label" numberOfLines={1} style={{ color: fg, fontSize: Math.min(fs(0.72), 15) }}>{['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'][d.getDay()]}</T>
              <T v="cardTitle" style={{ color: fg }}>{bn(d.getDate())}</T>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: has ? (highlighted ? c.onHero : c.primary) : 'transparent' }} />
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
  const dates = useMemo(() => data?.items.map(e => new Date(e.startsAt)) ?? [], [data]);
  const days = new Set(dates.map(dayKey));
  const next = items[0];
  const nd = next ? new Date(next.startsAt) : null;
  const shown = day ? items.filter(e => dayKey(new Date(e.startsAt)) === day) : items;

  return (
    <Screen maxWidth={920} header={<GlobalHeader />} contentStyle={{ gap: 10 }}>
      <PageHero title="সফরসূচি ও মজলিস" subtitle="দেশ-বিদেশের সফর, ওয়াজ ও মজলিসের সময়সূচি" Icon={CalendarDays} flush />
      {/* Next majlis, deep green. */}
      <View style={[{ padding: 18, gap: 8, borderRadius: radius.xl, backgroundColor: c.hero, borderWidth: 1, borderColor: c.heroDeep, overflow: 'hidden' }, cardShadow]}>
        <Atmosphere variant="hero" />
        <Domes color={c.onHero} height={76} />
        <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.cream, borderRadius: radius.full, paddingHorizontal: 14, paddingVertical: 4 }}>
          <CalendarDays color={c.primaryText} size={fs(1.1)} strokeWidth={1.75} />
          <T v="bodyMedium" style={{ color: c.ink }}>পরবর্তী মজলিস</T>
        </View>
        {next && nd ? (
          <>
            <T v="appTitle" style={{ color: c.onHero, fontSize: fs(1.4), lineHeight: fs(1.9) }}>{next.title}</T>
            <T style={{ color: c.onHero }}>{bnDate(nd)} · {bnTime(nd)}</T>
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <MapPin color={c.onHero} size={fs(1.05)} strokeWidth={1.75} />
              <T style={{ color: c.onHero, flex: 1 }}>{next.place}</T>
            </View>
          </>
        ) : (
          <T v="appTitle" style={{ color: c.onHero, fontSize: fs(1.5), lineHeight: fs(2) }}>নতুন সফরসূচি শীঘ্রই</T>
        )}
      </View>

      <WeekStrip days={days} dates={dates} selected={day} onSelect={setDay} />

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 }}>
        <View style={{ flex: 1 }}><SectionTitle first>আসন্ন সফরসূচি ও মজলিস</SectionTitle></View>
        {day ? <Tap accessibilityRole="button" onPress={() => setDay(null)}
          style={{ minHeight: minTapTarget, paddingHorizontal: 14, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 4, borderRadius: radius.full, backgroundColor: c.primarySoft }}>
          <T v="label" tone="primary">সব দেখুন</T><ChevronRight color={c.primaryText} size={16} />
        </Tap> : null}
      </View>
      {!loading && !shown.length ? (day ? <Empty title="এই দিনে কোনো মজলিস নেই" /> : <Empty title="নতুন সফরসূচি শীঘ্রই" body="তারিখ নির্ধারিত হলে এখানে জানানো হবে।" />) : null}
      <View style={{ gap: 12 }}>{shown.map((e, i) => <Enter key={e.id} index={i}><ScheduleCard e={e} highlight={e.id === next?.id} /></Enter>)}</View>
    </Screen>
  );
}
