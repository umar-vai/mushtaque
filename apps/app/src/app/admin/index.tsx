import { View, useWindowDimensions } from 'react-native';
import { BellRing, BookOpen, CalendarDays, ChevronRight, FileText, HandHeart, History, PlayCircle, ScrollText, Sparkles, Tags, Users } from '@/components/icons';
import type { LucideIcon } from 'lucide-react-native';
import type { AdminEntity } from '@drmushtaque/shared';
import { radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { PressLink } from '@/components/PressLink';
import { SectionTitle } from '@/components/Ornament';
import { T } from '@/components/T';
import { ENTITIES, ENTITY_ORDER } from '@/lib/adminConfig';
import { useAdminMe } from '@/lib/adminMe';

const ICONS: Record<AdminEntity, LucideIcon> = {
  schedule: CalendarDays, bayans: PlayCircle, books: BookOpen, duas: HandHeart, zikr: Sparkles,
  notices: BellRing, articles: ScrollText, pages: FileText, categories: Tags,
};

export default function AdminHome() {
  const { c, fs } = useTheme();
  const me = useAdminMe();
  const { width } = useWindowDimensions();
  const basis = width >= 700 ? '32%' : '47%';
  const sections = ENTITY_ORDER.filter(e => me.sections.includes(e));
  const row = (href: string, label: string, hint: string, Icon: LucideIcon) => (
    <PressLink key={href} href={href as never} scaleTo={0.99} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, minHeight: 64, borderRadius: radius.md, borderWidth: 1, borderColor: c.line, backgroundColor: pressed ? c.surface2 : c.surface })}>
      <Icon color={c.primaryText} size={fs(1.3)} strokeWidth={1.75} />
      <View style={{ flex: 1 }}>
        <T v="bodyMedium">{label}</T>
        <T v="meta" tone="muted">{hint}</T>
      </View>
      <ChevronRight color={c.muted} size={fs(1.2)} strokeWidth={1.75} />
    </PressLink>
  );
  return (
    <Screen header={<AppBar title="অ্যাডমিন প্যানেল" subtitle={`${me.name} · ${me.role === 'admin' ? 'অ্যাডমিন' : 'ম্যানেজার'}`} back />}>
      <T tone="muted">এখানে যা চেঞ্জ করবেন, ওয়েবসাইট ও অ্যাপে সাথে সাথে দেখা যাবে।</T>
      <SectionTitle>কনটেন্ট</SectionTitle>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {sections.map(e => {
          const Icon = ICONS[e];
          return (
            <PressLink key={e} href={`/admin/${e}` as never} style={({ pressed }) => ({ flexBasis: basis, flexGrow: 1, gap: 10, padding: 16, minHeight: 104, borderRadius: radius.md, borderWidth: 1, borderColor: c.line, backgroundColor: pressed ? c.surface2 : c.surface })}>
              <Icon color={c.primaryText} size={fs(1.5)} strokeWidth={1.75} />
              <T v="bodyMedium">{ENTITIES[e].title}</T>
            </PressLink>
          );
        })}
      </View>
      {me.role === 'admin' ? (
        <>
          <SectionTitle>ম্যানেজমেন্ট</SectionTitle>
          <View style={{ gap: 10 }}>
            {row('/admin/team', 'টিম মেম্বার', 'ম্যানেজার অ্যাড করুন, পারমিশন দিন', Users)}
            {row('/admin/audit', 'অ্যাক্টিভিটি লগ', 'কে কখন কী চেঞ্জ করেছেন', History)}
          </View>
        </>
      ) : null}
    </Screen>
  );
}
