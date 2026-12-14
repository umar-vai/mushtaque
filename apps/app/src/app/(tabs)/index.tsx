import { View, useWindowDimensions } from 'react-native';
import {
  BookMarked, BookText, CalendarCheck, CalendarDays, ChevronRight, Clock, HandHeart, HeartHandshake, Layers, ListChecks, Mail,
  MapPin, MessageCircleQuestion, NotebookText, Play, Quote, School, ScrollText, Bookmark, UserRound, Video, Headphones, BookOpen,
} from '@/components/icons';
import { bento, cardShadow, desktopBreakpoint, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { useApi, type BooksResponse, type ScheduleResponse } from '@/lib/api';
import { useAmal } from '@/lib/amal';
import { banglaDate, bn, bnDate, bnTime, hijriDate } from '@/lib/bn';
import { usePlace } from '@/lib/places';
import { Screen } from '@/components/Screen';
import { Atmosphere, BentoCard, BentoRow, BentoStack, GlobalHeader, Pattern } from '@/components/Bento';
import { PrayerStrip } from '@/components/PrayerStrip';
import { T } from '@/components/T';
import { PressLink } from '@/components/PressLink';
import { Enter } from '@/components/Motion';
import { NoticeBanner } from '@/components/NoticeBanner';
import { OfflineNote } from '@/components/OfflineNote';

/**
 * Home = the navigation dashboard ("Islamic Bento", design-system.md). Order: the most important current
 * information (next majlis from the admin-managed schedule), then one card for every major section.
 * Every card opens its real page; labels follow the existing pages (see docs/redesign-2026-12.md for the map).
 */

/** Full-width banner: the next majlis from the schedule, or the existing "coming soon" message. Opens সফরসূচি. */
function NextMajlis() {
  const { c, fs } = useTheme();
  const { data } = useApi<ScheduleResponse>('/schedule');
  const next = data?.items[0];
  const d = next ? new Date(next.startsAt) : null;
  const icon = { color: c.primaryText, size: fs(1.05), strokeWidth: 1.75 };
  return (
    <PressLink href="/schedule" scaleTo={0.98}
      accessibilityLabel={next && d ? `পরবর্তী মজলিস: ${next.title}, ${bnDate(d)}, ${next.place}` : 'পরবর্তী মজলিস: নতুন সফরসূচি শীঘ্রই'}
      style={[{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: radius.xl, backgroundColor: c.sage, borderWidth: 1, borderColor: c.line, overflow: 'hidden' }, cardShadow]}>
      <Atmosphere variant="sage" />
      <Pattern size={148} corner="tr" opacity={0.16} />
      <CalendarDays color={c.primaryText} size={fs(2.1)} strokeWidth={1.75} />
      <View style={{ flex: 1, gap: 4 }}>
        <T v="appTitle" style={{ fontSize: fs(1.3), lineHeight: fs(1.7) }}>পরবর্তী মজলিস</T>
        <View aria-hidden style={{ flexDirection: 'row', alignItems: 'center', maxWidth: 220 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: c.primaryText, opacity: 0.45 }} />
          <View style={{ width: 6, height: 6, transform: [{ rotate: '45deg' }], backgroundColor: c.primaryText, marginHorizontal: 4 }} />
          <View style={{ flex: 1, height: 1, backgroundColor: c.primaryText, opacity: 0.45 }} />
        </View>
        {next && d ? (
          <View style={{ gap: 2 }}>
            <T v="cardTitle" numberOfLines={2}>{next.title}</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Clock {...icon} />
              <T tone="ink2" style={{ flexShrink: 1 }}>{bnDate(d)} · {next.note ?? bnTime(d)}</T>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <MapPin {...icon} />
              <T tone="ink2" style={{ flexShrink: 1 }}>{next.place}</T>
            </View>
          </View>
        ) : (
          <T v="cardTitle" style={{ fontSize: fs(1.2) }}>নতুন সফরসূচি শীঘ্রই</T>
        )}
      </View>
      <ChevronRight color={c.primaryText} size={fs(1.3)} strokeWidth={1.75} />
    </PressLink>
  );
}

export default function Home() {
  const { width } = useWindowDimensions();
  const wide = width >= desktopBreakpoint;
  const tablet = width >= 700;
  const today = new Date();
  const place = usePlace();
  const books = useApi<BooksResponse>('/books');
  const { items, doneCount } = useAmal();
  const bookCount = books.data?.items.length;
  const H = tablet ? 104 : 88; // height of a normal card; the tall বয়ান card spans two

  // ── The cards (shared by phone and desktop arrangements) ──
  const bayan = <BentoCard href="/bayan" label="বয়ান" Icon={Play} tone="hero" layout="stack" minHeight={H * 2 + bento.gap} />;
  const video = <BentoCard href={{ pathname: '/bayan', params: { kind: 'video' } }} label="ভিডিও" a11y="ভিডিও বয়ান" Icon={Video} tone="sage" minHeight={H} />;
  const audio = <BentoCard href={{ pathname: '/bayan', params: { kind: 'audio' } }} label="অডিও" a11y="অডিও বয়ান" Icon={Headphones} tone="sage" minHeight={H} />;
  const amal = <BentoCard href="/page/daily-amal" label="আজকের আমল" sub="দৈনিক আমল" Icon={ListChecks} minHeight={H} />;
  const zikr = <BentoCard href="/amal" label="যিকির" sub={items.length ? `${bn(doneCount)}/${bn(items.length)} সম্পন্ন` : undefined} Icon={CalendarCheck} tone="green" minHeight={H} />;
  const schedule = <BentoCard href="/schedule" label="সফরসূচি" sub="মজলিস ও সফর" Icon={CalendarDays} minHeight={H} />;
  const about = <BentoCard href="/page/about" label="পরিচিতি" a11y="হযরতের পরিচিতি" Icon={UserRound} minHeight={H} />;
  const kitab = <BentoCard href="/kitab" label="গ্রন্থাবলি" sub={bookCount ? `${bn(bookCount)}টি কিতাব` : 'কিতাব'} Icon={Layers} tone="cream" minHeight={H} />;
  const sabak = <BentoCard href="/page/mamulat" label="সবক ও মামূলাত" a11y="মুরীদ মুতাআল্লিকীনের জন্য মামূলাত ও আসবাক" Icon={NotebookText} minHeight={H} />;
  const nasihat = <BentoCard href="/page/blog" label="নসিহত" a11y="নসিহত: হযরতের লেখা" Icon={Quote} layout="stack" minHeight={H} />;
  const duas = <BentoCard href="/duas" label="দোয়া-দূরূদ" Icon={HandHeart} layout="stack" minHeight={H} />;
  const quran = <BentoCard href="/page/কুরআন" label="কুরআন" Icon={BookOpen} layout="stack" minHeight={H} />;
  const madrasa = <BentoCard href="/page/মাদ্রাসা" label="মাদ্রাসা" Icon={School} tone="hero" minHeight={H} />;
  const contact = <BentoCard href="/page/demra-paiti-madrasa" label="যোগাযোগ" a11y="যোগাযোগ: ডেমরা পাইটি মাদ্রাসা" Icon={Mail} minHeight={H} />;
  // Other existing sections, so every page is one tap from home.
  const articles = <BentoCard href="/articles" label="প্রবন্ধ" Icon={ScrollText} layout="stack" minHeight={H} />;
  const fatwa = <BentoCard href="/page/fatwa-and-qa" label="ফতোয়া ও প্রশ্নোত্তর" Icon={MessageCircleQuestion} layout="stack" minHeight={H} />;
  const donate = <BentoCard href="/page/অনুদান" label="দান ও অনুদান" Icon={HeartHandshake} layout="stack" minHeight={H} />;
  const recommended = <BentoCard href="/page/recommended-books" label="প্রস্তাবিত কিতাব" a11y="পড়ার জন্য প্রস্তাবিত কিতাব" Icon={BookText} minHeight={H} />;
  const saved = <BentoCard href="/saved" label="সেভ করা লিস্ট" Icon={Bookmark} minHeight={H} />;
  const more = <BentoCard href="/more" label="আরও সব পাতা" Icon={BookMarked} tone="sage" minHeight={H} />;

  const prayer = (
    <View style={{ marginTop: wide ? 0 : 14 }}>
      <T v="meta" tone="muted" style={{ marginBottom: 2 }}>{bnDate(today)} · {banglaDate(today)} · {hijriDate(today)} · {place.name}</T>
      <PrayerStrip />
    </View>
  );

  if (wide) {
    return (
      <Screen maxWidth={bento.maxWidth} contentStyle={{ paddingHorizontal: bento.padWide, paddingTop: 24, gap: bento.gap }}>
        <NoticeBanner />
        <Enter><View style={{ flexDirection: 'row', gap: 24, alignItems: 'center' }}>
          <View style={{ flex: 1.3 }}><NextMajlis /></View>
          <View style={{ flex: 1 }}>{prayer}</View>
        </View></Enter>
        <Enter index={1}><BentoRow>
          <View style={{ flex: 1.4 }}>{bayan}</View>
          <BentoStack>{video}{audio}</BentoStack>
          <BentoStack>{amal}{zikr}</BentoStack>
          <BentoStack>{schedule}{about}</BentoStack>
        </BentoRow></Enter>
        <Enter index={2}><BentoRow>{kitab}{sabak}{madrasa}{contact}</BentoRow></Enter>
        <Enter index={3}><BentoRow>{nasihat}{duas}{quran}{articles}{fatwa}{donate}</BentoRow></Enter>
        <Enter index={4}><BentoRow>{recommended}{saved}{more}</BentoRow></Enter>
      </Screen>
    );
  }

  return (
    <Screen header={<GlobalHeader />} contentStyle={{ gap: bento.gap, paddingTop: 4 }}>
      <OfflineNote show={books.offline && !!books.data} />
      <NoticeBanner />
      <Enter><NextMajlis /></Enter>
      <Enter index={1}><BentoRow><View style={{ flex: 1.1 }}>{bayan}</View><BentoStack>{video}{audio}</BentoStack></BentoRow></Enter>
      <Enter index={2}><BentoRow>{amal}{zikr}</BentoRow></Enter>
      <Enter index={3}><BentoRow>{schedule}{about}</BentoRow></Enter>
      <Enter index={4}><BentoRow>{kitab}{sabak}</BentoRow></Enter>
      <Enter index={5}><BentoRow>{nasihat}{duas}{quran}</BentoRow></Enter>
      <BentoRow><View style={{ flex: 1.25 }}>{madrasa}</View>{contact}</BentoRow>
      <BentoRow>{articles}{fatwa}{donate}</BentoRow>
      <BentoRow>{recommended}{saved}</BentoRow>
      {prayer}
    </Screen>
  );
}
