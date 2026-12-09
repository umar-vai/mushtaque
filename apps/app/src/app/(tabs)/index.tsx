import { View, useWindowDimensions } from 'react-native';
import { ChevronRight, Search } from '@/components/icons';
import { desktopBreakpoint, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { useApi, type BayansResponse, type BooksResponse, type ScheduleResponse } from '@/lib/api';
import { banglaDate, bnDate, hijriDate } from '@/lib/bn';
import { usePlace } from '@/lib/places';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { BrandMark } from '@/components/BrandMark';
import { SectionTitle } from '@/components/Ornament';
import { PrayerStrip } from '@/components/PrayerStrip';
import { ScheduleCard } from '@/components/ScheduleCard';
import { BayanCard } from '@/components/BayanCard';
import { AmalSummary } from '@/components/AmalSummary';
import { BookCover } from '@/components/BookCover';
import { Empty } from '@/components/Empty';
import { T } from '@/components/T';
import { PressLink } from '@/components/PressLink';
import { Enter } from '@/components/Motion';
import { NoticeBanner } from '@/components/NoticeBanner';
import { OfflineNote } from '@/components/OfflineNote';

/** Looks like a search box; opens the search page. */
function SearchBar() {
  const { c, fs } = useTheme();
  return (
    <PressLink href={'/search' as never} accessibilityLabel="সার্চ করুন" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, marginTop: 6, marginBottom: 8, paddingHorizontal: 14, borderRadius: radius.md, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface }}>
      <Search color={c.muted} size={fs(1.2)} strokeWidth={1.75} />
      <T tone="muted" style={{ flex: 1 }}>কিতাব, বয়ান, দোয়া সার্চ করুন</T>
    </PressLink>
  );
}

function MoreLink({ href, label }: { href: string; label: string }) {
  const { c, fs } = useTheme();
  return (
    <PressLink href={href as never} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48 }}>
        <T v="bodyMedium" tone="primary">{label}</T>
        <ChevronRight color={c.primaryText} size={fs(1.2)} strokeWidth={1.75} />
      </PressLink>
  );
}

export default function Home() {
  const { c } = useTheme();
  const { width } = useWindowDimensions();
  const wide = width >= desktopBreakpoint;
  const today = new Date();
  const place = usePlace();
  const schedule = useApi<ScheduleResponse>('/schedule');
  const bayans = useApi<BayansResponse>('/bayans');
  const books = useApi<BooksResponse>('/books');
  const next = schedule.data?.items[0];
  const latest = bayans.data?.items[0];

  const prayer = (
    <View>
      {wide ? <T tone="muted" style={{ marginBottom: 8 }}>{bnDate(today)} · {banglaDate(today)} · {hijriDate(today)} · {place.name}</T> : null}
      <PrayerStrip />
    </View>
  );
  const scheduleBlock = (
    <View>
      <SectionTitle first={wide}>হযরতের পরবর্তী মজলিস</SectionTitle>
      {next ? <ScheduleCard e={next} /> : <Empty title="নতুন সফরসূচি শীঘ্রই" body="হযরতের পরবর্তী মজলিসের তারিখ ও স্থান এখানে দেখা যাবে।" />}
      <MoreLink href="/schedule" label="পুরো সফরসূচি দেখুন" />
    </View>
  );
  const bayanBlock = (
    <View>
      <SectionTitle>সর্বশেষ বয়ান</SectionTitle>
      {latest ? <BayanCard b={latest} /> : <Empty title="বয়ান যুক্ত হচ্ছে" body="হযরতের বাছাই করা বয়ান শিগগিরই এখানে দেখা যাবে।" />}
      <MoreLink href="/bayan" label="সব বয়ান" />
    </View>
  );
  const amalBlock = (
    <View>
      <SectionTitle>আজকের আমল</SectionTitle>
      <AmalSummary />
    </View>
  );
  const shelf = books.data?.items.slice(0, wide ? 6 : 3) ?? [];
  const shelfBlock = shelf.length ? (
    <View>
      <SectionTitle>কিতাবখানা</SectionTitle>
      <View style={{ flexDirection: 'row', gap: wide ? 24 : 14, alignItems: 'flex-end', paddingBottom: 10, borderBottomWidth: 3, borderBottomColor: c.gold }}>
        {shelf.map((b, i) => (
          <Enter key={b.slug} index={i} delay={150} style={{ flex: 1 }}>
            <PressLink href={{ pathname: '/kitab/[slug]', params: { slug: b.slug } }} accessibilityLabel={b.title}>
              <BookCover title={b.title} width={wide ? 150 : 100} />
            </PressLink>
          </Enter>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: wide ? 24 : 14, marginTop: 6 }}>
        {shelf.map(b => <T key={b.slug} v="meta" numberOfLines={2} style={{ flex: 1 }}>{b.title}</T>)}
      </View>
      <MoreLink href="/kitab" label="সব কিতাব" />
    </View>
  ) : null;

  if (wide) {
    return (
      <Screen maxWidth={1180} contentStyle={{ paddingHorizontal: 48, paddingTop: 32 }}>
        <View style={{ flexDirection: 'row', gap: 40 }}>
          <View style={{ flex: 1.7 }}><NoticeBanner /><Enter>{prayer}</Enter><View style={{ height: 8 }} /><Enter index={2}>{bayanBlock}</Enter></View>
          <View style={{ flex: 1 }}><Enter index={1}>{scheduleBlock}</Enter><Enter index={3}>{amalBlock}</Enter></View>
        </View>
        <Enter index={4}>{shelfBlock}</Enter>
      </Screen>
    );
  }
  return (
    <Screen
      header={
        <AppBar
          title="ড. মুশতাক আহমদ"
          subtitle={`${bnDate(today)} · ${place.name}`}
          leading={<BrandMark />}
        />
      }
    >
      <Enter variant="fade"><T v="meta" tone="muted" style={{ marginBottom: 4 }}>{banglaDate(today)} · {hijriDate(today)}</T></Enter>
      <SearchBar />
      <OfflineNote show={books.offline && !!books.data} />
      <NoticeBanner />
      <Enter index={1}>{prayer}</Enter>
      <Enter index={2}>{scheduleBlock}</Enter>
      <Enter index={3}>{bayanBlock}</Enter>
      <Enter index={4}>{amalBlock}</Enter>
      {shelfBlock ? <Enter index={5}>{shelfBlock}</Enter> : null}
    </Screen>
  );
}
