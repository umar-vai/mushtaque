import { View } from 'react-native';
import { router, type Href } from 'expo-router';
import { BookOpen, ChevronRight, PlayCircle, ScrollText } from 'lucide-react-native';
import type { BookmarkItem } from '@drmushtaque/shared';
import { useTheme } from '@/theme/ThemeProvider';
import { useBookmarks } from '@/lib/bookmarks';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { Button } from '@/components/Button';
import { Empty } from '@/components/Empty';
import { PressLink } from '@/components/PressLink';
import { T } from '@/components/T';

const KINDS = {
  book: { label: 'কিতাব', Icon: BookOpen, href: (slug: string): Href => ({ pathname: '/kitab/[slug]', params: { slug } }) },
  bayan: { label: 'বয়ান', Icon: PlayCircle, href: (id: string): Href => ({ pathname: '/bayan/[id]', params: { id } }) },
  article: { label: 'প্রবন্ধ', Icon: ScrollText, href: (slug: string): Href => ({ pathname: '/articles/[slug]', params: { slug } }) },
} satisfies Record<BookmarkItem['kind'], unknown>;

export default function Saved() {
  const { c, fs } = useTheme();
  const { items, signedIn } = useBookmarks();
  return (
    <Screen header={<AppBar title="সংরক্ষিত তালিকা" back />}>
      {!items.length ? <Empty title="এখনো কিছু রাখা হয়নি" body="কোনো কিতাব, বয়ান বা প্রবন্ধ খুলে “সংরক্ষণ করে রাখুন” চাপুন।" /> : null}
      {items.map(i => {
        const k = KINDS[i.kind];
        return (
          <PressLink key={`${i.kind}:${i.refId}`} href={k.href(i.refId)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, minHeight: 64, borderBottomWidth: 1, borderBottomColor: c.line }}>
            <k.Icon color={c.primaryText} size={fs(1.35)} strokeWidth={1.75} />
            <View style={{ flex: 1 }}>
              <T v="bodyMedium">{i.title}</T>
              <T v="meta" tone="muted">{k.label}</T>
            </View>
            <ChevronRight color={c.muted} size={fs(1.2)} strokeWidth={1.75} />
          </PressLink>
        );
      })}
      {!signedIn ? (
        <View style={{ gap: 12, marginTop: 24 }}>
          <T tone="muted">এই তালিকা এখন শুধু এই ডিভাইসে আছে। Google দিয়ে প্রবেশ করলে ফোন বদলালেও থাকবে।</T>
          <Button label="প্রবেশ করুন" onPress={() => router.push('/account')} />
        </View>
      ) : null}
    </Screen>
  );
}
