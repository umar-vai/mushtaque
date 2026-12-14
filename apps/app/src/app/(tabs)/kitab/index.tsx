import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ScrollView, TextInput, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { BookOpen, Layers, Search } from '@/components/icons';
import { desktopBreakpoint, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { useApi, type BooksResponse } from '@/lib/api';
import { useLastRead } from '@/lib/reading';
import { bn } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { GlobalHeader, PageHero } from '@/components/Bento';
import { BookCover } from '@/components/BookCover';
import { Button, Chip } from '@/components/Button';
import { SectionTitle } from '@/components/Ornament';
import { Empty } from '@/components/Empty';
import { T } from '@/components/T';
import { PressLink } from '@/components/PressLink';
import { Enter, Placeholder } from '@/components/Motion';
import { offlineSupported, useOfflineBooks } from '@/lib/offlineBooks';
import { OfflineNote } from '@/components/OfflineNote';

const mb = (bytes: number) => (bytes ? `${bn((bytes / 1e6).toFixed(bytes > 1e7 ? 0 : 1))} এমবি` : '');

/** A mouse can't swipe a hidden-scrollbar row, so wide screens wrap the chips instead. */
function ChipRow({ wrap, children }: { wrap: boolean; children: ReactNode }) {
  if (wrap) return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>{children}</View>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14, marginHorizontal: -16 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
      {children}
    </ScrollView>
  );
}

export default function Library() {
  const { c, fs, f, scale } = useTheme();
  const { width } = useWindowDimensions();
  const standardColumns = width >= desktopBreakpoint ? 6 : width >= 600 ? 4 : 3;
  const cols = scale >= 1.4 ? standardColumns - 1 : standardColumns;
  const { data, loading, offline: noNet } = useApi<BooksResponse>('/books');
  const catList = useApi<{ items: { slug: string; name: string }[] }>('/categories');
  const catName = (slug: string) => catList.data?.items.find(x => x.slug === slug)?.name ?? slug;
  const last = useLastRead();
  const offline = useOfflineBooks();
  const [onPhone, setOnPhone] = useState(false);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  useEffect(() => { const t = setTimeout(() => setAll(true), 120); return () => clearTimeout(t); }, []);
  const books = data?.items ?? [];
  // Chips follow the category order set in the admin panel, not the order books happen to arrive in.
  const cats = useMemo(() => {
    const order = catList.data?.items.map(x => x.slug) ?? [];
    return [...new Set(books.map(b => b.category).filter(Boolean) as string[])].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  }, [books, catList.data]);
  const savedCount = offlineSupported ? Object.keys(offline.saved).length : 0;
  const shown = books.filter(b => (!onPhone || !!offline.saved[b.slug]) && (!cat || b.category === cat) && (!q.trim() || `${b.title} ${b.author ?? ''}`.toLowerCase().includes(q.trim().toLowerCase())));
  const rows: (typeof shown)[] = [];
  for (let i = 0; i < shown.length; i += cols) rows.push(shown.slice(i, i + cols));

  return (
    <Screen maxWidth={1100} header={<GlobalHeader />}>
      <PageHero title="গ্রন্থাবলি" subtitle={books.length ? `লাইব্রেরি · ${bn(books.length)}টি পিডিএফ কিতাব` : 'লাইব্রেরি · পিডিএফ কিতাব'} Icon={Layers} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, borderWidth: 1, borderColor: c.line2, borderRadius: radius.xl, paddingHorizontal: 16, backgroundColor: c.surface }}>
        <Search color={c.muted} size={fs(1.2)} strokeWidth={1.75} />
        <TextInput value={q} onChangeText={setQ} placeholder="কিতাবের নাম দিয়ে সার্চ করুন" placeholderTextColor={c.muted} accessibilityLabel="কিতাবের নাম দিয়ে সার্চ করুন"
          style={{ flex: 1, fontFamily: f.body, fontSize: fs(1), color: c.ink, minHeight: 48, outlineStyle: 'none' } as never} />
      </View>
      {cats.length || savedCount ? <ChipRow wrap={width >= desktopBreakpoint}>
        <Chip label="সব" selected={!cat && !onPhone} onPress={() => { setCat(null); setOnPhone(false); }} />
        {savedCount ? <Chip label={`ফোনে রাখা (${bn(savedCount)})`} selected={onPhone} onPress={() => { setOnPhone(!onPhone); setCat(null); }} /> : null}
        {cats.map(x => <Chip key={x} label={catName(x)} selected={cat === x} onPress={() => { setCat(x); setOnPhone(false); }} />)}
      </ChipRow> : null}

      {last ? (
        <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center', marginTop: 18, padding: 14, backgroundColor: c.cream, borderWidth: 1, borderColor: c.line, borderRadius: radius.lg }}>
          <BookCover title={last.title} width={64} />
          <View style={{ flex: 1, gap: 4 }}>
            <T v="bodyMedium">{last.title}</T>
            <T v="meta" tone="muted">শেষবার পড়েছেন</T>
            <Button label="পড়া চালিয়ে যান" icon={<BookOpen color={c.onPrimary} size={fs(1.2)} strokeWidth={1.75} />}
              onPress={() => router.push({ pathname: '/kitab/[slug]', params: { slug: last.slug } })} />
          </View>
        </View>
      ) : null}

      <OfflineNote show={noNet && !!books.length} />
      <SectionTitle>সব কিতাব</SectionTitle>
      {!loading && !shown.length ? <Empty title="কোনো কিতাব মেলেনি" body="অন্য নাম লিখে সার্চ করুন।" /> : null}
      {loading && !books.length ? (
        <View style={{ flexDirection: 'row', gap: 14, paddingBottom: 10, borderBottomWidth: 3, borderBottomColor: c.gold }}>
          {Array.from({ length: cols }, (_, i) => <Placeholder key={i} style={{ flex: 1, aspectRatio: 0.7, borderRadius: 3, backgroundColor: c.surface2 }} />)}
        </View>
      ) : null}
      {(all ? rows : rows.slice(0, 5)).map((row, r) => (
        <Enter key={`${cat ?? ''}-${r}`} index={r}>
          <View style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-end', paddingBottom: 10, borderBottomWidth: 3, borderBottomColor: c.gold }}>
            {row.map(b => (
              <PressLink key={b.slug} href={{ pathname: '/kitab/[slug]', params: { slug: b.slug } }} accessibilityLabel={`${b.title}, পড়ুন`} style={{ flex: 1, alignItems: 'center' }}>
                  <BookCover title={b.title} width={Math.min(150, (Math.min(width, 1100) - 40 - 14 * (cols - 1)) / cols)} />
                </PressLink>
            ))}
            {Array.from({ length: cols - row.length }, (_, i) => <View key={'x' + i} style={{ flex: 1 }} />)}
          </View>
          <View style={{ flexDirection: 'row', gap: 14, marginTop: 6, marginBottom: 18 }}>
            {row.map(b => (
              <View key={b.slug} style={{ flex: 1 }}>
                <T v="meta" numberOfLines={3}>{b.title}</T>
                <T v="label" tone={offline.saved[b.slug] ? 'primary' : 'muted'}>{offline.saved[b.slug] ? 'ফোনে আছে' : mb(b.sizeBytes)}</T>
              </View>
            ))}
            {Array.from({ length: cols - row.length }, (_, i) => <View key={'y' + i} style={{ flex: 1 }} />)}
          </View>
        </Enter>
      ))}
    </Screen>
  );
}
