import { View } from 'react-native';
import { Bookmark, BookText, CalendarDays, CircleUserRound, ChevronRight, HandHeart, HeartHandshake, Landmark, MessageCircleQuestion, ScrollText, Settings, UserRound, Search } from '@/components/icons';
import type { LucideIcon } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { SectionTitle } from '@/components/Ornament';
import { T } from '@/components/T';
import { PressLink } from '@/components/PressLink';
import { Enter } from '@/components/Motion';

type Item = { href: string; label: string; hint?: string; Icon: LucideIcon };
const GROUPS: { title: string; items: Item[] }[] = [
  { title: 'হযরত ও প্রতিষ্ঠান', items: [
    { href: '/page/about', label: 'হযরতের পরিচিতি', Icon: UserRound },
    { href: '/schedule', label: 'সফরসূচি', hint: 'কোথায় কবে মজলিস', Icon: CalendarDays },
    { href: '/page/মাদ্রাসা', label: 'মাদ্রাসা', Icon: Landmark },
    { href: '/page/demra-paiti-madrasa', label: 'ডেমরা পাইটি মাদ্রাসা', Icon: Landmark },
  ] },
  { title: 'পড়াশোনা', items: [
    { href: '/search', label: 'সার্চ', hint: 'কিতাব, বয়ান, প্রবন্ধ ও দোয়া একসাথে', Icon: Search },
    { href: '/saved', label: 'সেভ করা লিস্ট', hint: 'আপনার রাখা কিতাব, বয়ান ও প্রবন্ধ', Icon: Bookmark },
    { href: '/duas', label: 'দোয়া-দূরূদ', Icon: HandHeart },
    { href: '/articles', label: 'প্রবন্ধ', hint: 'হযরতের লেখা ও কিতাব-পরিচিতি', Icon: ScrollText },
    { href: '/page/fatwa-and-qa', label: 'ফতোয়া ও প্রশ্নোত্তর', Icon: MessageCircleQuestion },
    { href: '/page/recommended-books', label: 'পড়ার জন্য প্রস্তাবিত কিতাব', Icon: BookText },
  ] },
  { title: 'অন্যান্য', items: [
    { href: '/page/অনুদান', label: 'দান ও অনুদান', Icon: HeartHandshake },
    { href: '/account', label: 'আমার অ্যাকাউন্ট', hint: 'Google দিয়ে লগইন, আমল ও সেভ করা লিস্ট', Icon: CircleUserRound },
    { href: '/settings', label: 'সেটিংস', hint: 'ফন্ট সাইজ, ফন্ট ও থিম', Icon: Settings },
  ] },
];

export default function More() {
  const { c, fs } = useTheme();
  return (
    <Screen header={<AppBar title="আরও" />}>
      {GROUPS.map((g, gi) => (
        <View key={g.title}>
          <SectionTitle first={gi === 0}>{g.title}</SectionTitle>
          <Enter index={gi} style={{ backgroundColor: c.surface, borderRadius: 10, borderWidth: 1, borderColor: c.line }}>
            {g.items.map((it, i) => (
              <PressLink key={it.href} href={it.href as never} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, minHeight: 64, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: c.line, backgroundColor: pressed ? c.surface2 : 'transparent' })} scaleTo={0.99}>
                  <it.Icon color={c.primaryText} size={fs(1.35)} strokeWidth={1.75} />
                  <View style={{ flex: 1 }}>
                    <T v="bodyMedium">{it.label}</T>
                    {it.hint ? <T v="meta" tone="muted">{it.hint}</T> : null}
                  </View>
                  <ChevronRight color={c.muted} size={fs(1.2)} strokeWidth={1.75} />
                </PressLink>
            ))}
          </Enter>
        </View>
      ))}
    </Screen>
  );
}
