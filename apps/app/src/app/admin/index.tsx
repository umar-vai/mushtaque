import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronRight, History, Users } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { SectionTitle } from '@/components/Ornament';
import { T } from '@/components/T';
import { ENTITIES, ENTITY_ORDER } from '@/lib/adminConfig';
import { useAdminMe } from '@/lib/adminMe';

export default function AdminHome() {
  const { c, fs } = useTheme();
  const me = useAdminMe();
  const row = (href: string, label: string, hint?: string, icon?: React.ReactNode, first?: boolean) => (
    <Pressable key={href} accessibilityRole="link" onPress={() => router.push(href as never)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, minHeight: 60, borderTopWidth: first ? 0 : 1, borderTopColor: c.line, backgroundColor: pressed ? c.surface2 : 'transparent' })}>
        {icon}
        <View style={{ flex: 1, paddingVertical: 8 }}>
          <T v="bodyMedium">{label}</T>
          {hint ? <T v="meta" tone="muted">{hint}</T> : null}
        </View>
        <ChevronRight color={c.muted} size={fs(1.2)} strokeWidth={1.75} />
    </Pressable>
  );
  const box = { backgroundColor: c.surface, borderRadius: 10, borderWidth: 1, borderColor: c.line } as const;
  return (
    <Screen header={<AppBar title="পরিচালনা" subtitle={`${me.name} · ${me.role === 'admin' ? 'পরিচালক' : 'সম্পাদক'}`} back />}>
      <T tone="muted">এখানে যা বদলাবেন, ওয়েবসাইট ও অ্যাপে সাথে সাথে দেখা যাবে। অ্যাপ নতুন করে ইনস্টল করতে হবে না।</T>
      <SectionTitle>বিষয়বস্তু</SectionTitle>
      <View style={box}>{ENTITY_ORDER.map((e, i) => row(`/admin/${e}`, ENTITIES[e].title, undefined, undefined, i === 0))}</View>
      {me.role === 'admin' ? (
        <>
          <SectionTitle>পরিচালক</SectionTitle>
          <View style={box}>
            {row('/admin/users', 'ব্যবহারকারী ও অনুমতি', 'কে সম্পাদক বা পরিচালক', <Users color={c.primaryText} size={fs(1.3)} strokeWidth={1.75} />, true)}
            {row('/admin/audit', 'পরিবর্তনের খাতা', 'কে কখন কী বদলেছেন', <History color={c.primaryText} size={fs(1.3)} strokeWidth={1.75} />)}
          </View>
        </>
      ) : null}
    </Screen>
  );
}
