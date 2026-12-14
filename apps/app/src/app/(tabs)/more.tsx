import { View, useWindowDimensions } from 'react-native';
import {
  Bookmark, BookOpen, BookText, CalendarCheck, CalendarDays, CircleUserRound, ChevronRight, Ellipsis, HandHeart, HeartHandshake, Layers,
  ListChecks, Mail, MessageCircleQuestion, NotebookText, PlayCircle, Quote, School, ScrollText, Search, Settings, UserRound,
} from '@/components/icons';
import type { LucideIcon } from 'lucide-react-native';
import { cardShadow, desktopBreakpoint, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/components/Screen';
import { Atmosphere, GlobalHeader, PageHero } from '@/components/Bento';
import { SectionTitle } from '@/components/Ornament';
import { T } from '@/components/T';
import { PressLink } from '@/components/PressLink';
import { Enter } from '@/components/Motion';
import { TextSizeControl } from '@/components/TextSizeControl';

/** Every page of the site, grouped. The header's menu button opens this page too. */
type Item = { href: string; label: string; hint?: string; Icon: LucideIcon };
const GROUPS: { title: string; items: Item[] }[] = [
  { title: 'হযরত ও প্রতিষ্ঠান', items: [
    { href: '/page/about', label: 'হযরতের পরিচিতি', Icon: UserRound },
    { href: '/schedule', label: 'সফরসূচি', hint: 'কোথায় কবে মজলিস', Icon: CalendarDays },
    { href: '/page/মাদ্রাসা', label: 'মাদ্রাসা', Icon: School },
    { href: '/page/demra-paiti-madrasa', label: 'ডেমরা পাইটি মাদ্রাসা', hint: 'যোগাযোগ', Icon: Mail },
  ] },
  { title: 'বয়ান ও আমল', items: [
    { href: '/bayan', label: 'বয়ান', hint: 'ভিডিও ও অডিও', Icon: PlayCircle },
    { href: '/page/daily-amal', label: 'আজকের আমল', hint: 'দৈনিক আমল', Icon: ListChecks },
    { href: '/amal', label: 'যিকির', hint: 'গণনা ও আজকের লিস্ট', Icon: CalendarCheck },
    { href: '/duas', label: 'দোয়া-দূরূদ', Icon: HandHeart },
    { href: '/page/কুরআন', label: 'কুরআন', Icon: BookOpen },
  ] },
  { title: 'পড়াশোনা', items: [
    { href: '/kitab', label: 'গ্রন্থাবলি', hint: 'পিডিএফ কিতাবের লাইব্রেরি', Icon: Layers },
    { href: '/page/mamulat', label: 'সবক ও মামূলাত', hint: 'মুরীদ মুতাআল্লিকীনের জন্য মামূলাত ও আসবাক', Icon: NotebookText },
    { href: '/page/blog', label: 'নসিহত', hint: 'হযরতের লেখা', Icon: Quote },
    { href: '/articles', label: 'প্রবন্ধ', hint: 'হযরতের লেখা ও কিতাব-পরিচিতি', Icon: ScrollText },
    { href: '/page/fatwa-and-qa', label: 'ফতোয়া ও প্রশ্নোত্তর', Icon: MessageCircleQuestion },
    { href: '/page/recommended-books', label: 'পড়ার জন্য প্রস্তাবিত কিতাব', Icon: BookText },
    { href: '/search', label: 'সার্চ', hint: 'কিতাব, বয়ান, প্রবন্ধ ও দোয়া একসাথে', Icon: Search },
    { href: '/saved', label: 'সেভ করা লিস্ট', hint: 'আপনার রাখা কিতাব, বয়ান ও প্রবন্ধ', Icon: Bookmark },
  ] },
  { title: 'অন্যান্য', items: [
    { href: '/page/অনুদান', label: 'দান ও অনুদান', Icon: HeartHandshake },
    { href: '/account', label: 'আমার অ্যাকাউন্ট', hint: 'Google দিয়ে লগইন, আমল ও সেভ করা লিস্ট', Icon: CircleUserRound },
    { href: '/settings', label: 'সেটিংস', hint: 'ফন্ট সাইজ, ফন্ট ও থিম', Icon: Settings },
  ] },
];

export default function More() {
  const { c, fs, isDark } = useTheme();
  const wide = useWindowDimensions().width >= desktopBreakpoint;
  return (
    <Screen maxWidth={1080} header={<GlobalHeader />}>
      <PageHero title="আরও" subtitle="সাইটের সব পাতা এক জায়গায়" Icon={Ellipsis} />
      <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, paddingLeft: 16, borderRadius: radius.lg, backgroundColor: c.sageSoft, borderWidth: 1, borderColor: isDark ? c.line : c.surface, overflow: 'hidden' }, cardShadow]}>
        <Atmosphere variant="sage" opacity={0.76} />
        <T v="bodyMedium" style={{ flex: 1 }}>লেখার আকার</T>
        <TextSizeControl />
      </View>
      <View style={{ flexDirection: wide ? 'row' : 'column', flexWrap: wide ? 'wrap' : 'nowrap', columnGap: 16 }}>
      {GROUPS.map((g, gi) => (
        <View key={g.title} style={wide ? { flexBasis: '48%', flexGrow: 1 } : undefined}>
          <SectionTitle>{g.title}</SectionTitle>
          <Enter index={gi} style={{ gap: 8 }}>
            {g.items.map(it => (
              <PressLink key={it.href} href={it.href as never} scaleTo={0.98}
                style={[{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14, minHeight: 64, paddingVertical: 10, borderRadius: radius.lg, backgroundColor: c.sageSoft, borderWidth: 1, borderColor: isDark ? c.line : c.surface, overflow: 'hidden' }, cardShadow]}>
                <Atmosphere variant="sage" opacity={0.74} />
                <View style={{ width: fs(2.4), height: fs(2.4), borderRadius: radius.md, backgroundColor: c.primarySoft, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}>
                  <it.Icon color={c.primaryText} size={fs(1.35)} strokeWidth={1.75} />
                </View>
                <View style={{ flex: 1 }}>
                  <T v="cardTitle">{it.label}</T>
                  {it.hint ? <T v="meta" tone="muted">{it.hint}</T> : null}
                </View>
                <View><ChevronRight color={c.primaryText} size={fs(1.2)} strokeWidth={1.75} /></View>
              </PressLink>
            ))}
          </Enter>
        </View>
      ))}
      </View>
    </Screen>
  );
}
