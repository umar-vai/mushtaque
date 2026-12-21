import { useState } from 'react';
import { View } from 'react-native';
import { radius } from '@drmushtaque/ui';
import type { Dua } from '@drmushtaque/shared';
import { useTheme } from '@/theme/ThemeProvider';
import { useApi, type ArticleListItem, type BayansResponse, type BooksResponse } from '@/lib/api';
import { bn } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { SectionTitle } from '@/components/Ornament';
import { Empty } from '@/components/Empty';
import { PressLink } from '@/components/PressLink';
import { ChevronRight } from '@/components/icons';
import { SearchField } from '@/components/SearchField';
import { T } from '@/components/T';

type Hit = { key: string; title: string; meta?: string | null; href: unknown };
const norm = (s: string) => s.normalize('NFC').toLowerCase();
const LIMIT = 15;

/** One box that searches books, bayans, articles and duas (works offline with the saved lists). */
export default function SearchScreen() {
  const { c, fs } = useTheme();
  const [q, setQ] = useState('');
  const books = useApi<BooksResponse>('/books').data?.items ?? [];
  const bayans = useApi<BayansResponse>('/bayans').data?.items ?? [];
  const articles = useApi<{ items: ArticleListItem[] }>('/articles').data?.items ?? [];
  const duas = useApi<{ items: Dua[] }>('/duas').data?.items ?? [];

  const words = norm(q.trim()).split(/\s+/).filter(Boolean);
  const match = (...text: (string | null | undefined)[]) => { const s = norm(text.filter(Boolean).join(' ')); return words.every(w => s.includes(w)); };
  const groups: { title: string; hits: Hit[] }[] = !words.length ? [] : [
    { title: 'কিতাব', hits: books.filter(b => match(b.title, b.author)).map(b => ({ key: b.slug, title: b.title, meta: b.author, href: { pathname: '/kitab/[slug]', params: { slug: b.slug } } })) },
    { title: 'বয়ান', hits: bayans.filter(b => match(b.title, b.place)).map(b => ({ key: String(b.id), title: b.title, meta: b.place, href: { pathname: '/bayan/[id]', params: { id: String(b.id) } } })) },
    { title: 'প্রবন্ধ', hits: articles.filter(a => match(a.title, a.excerpt)).map(a => ({ key: a.slug, title: a.title, href: { pathname: '/articles/[slug]', params: { slug: a.slug } } })) },
    { title: 'দোয়া', hits: duas.filter(d => match(d.title, d.meaning, d.transliteration)).map(d => ({ key: String(d.id), title: d.title, href: '/duas' })) },
  ].filter(g => g.hits.length);

  return (
    <Screen header={<AppBar title="সার্চ" back />}>
      <SearchField label="সার্চ করুন" value={q} onChangeText={setQ} autoFocus placeholder="কিতাব, বয়ান, প্রবন্ধ, দোয়া" />
      {!words.length ? <T tone="muted" style={{ marginTop: 12 }}>নাম বা বিষয়ের একটি-দুটি শব্দ লিখুন।</T> : null}
      {words.length && !groups.length ? <View style={{ marginTop: 20 }}><Empty title="কিছু পাওয়া যায়নি" body="অন্য শব্দ লিখে দেখুন।" /></View> : null}
      {groups.map(g => (
        <View key={g.title}>
          <SectionTitle>{`${g.title} (${bn(g.hits.length)})`}</SectionTitle>
          <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: c.line, overflow: 'hidden' }}>
            {g.hits.slice(0, LIMIT).map((h, i) => (
              <PressLink key={h.key} href={h.href as never} scaleTo={0.99} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, minHeight: 56, borderTopWidth: i ? 1 : 0, borderTopColor: c.line, backgroundColor: pressed ? c.surface2 : 'transparent' })}>
                <View style={{ flex: 1 }}>
                  <T>{h.title}</T>
                  {h.meta ? <T v="meta" tone="muted">{h.meta}</T> : null}
                </View>
                <ChevronRight color={c.muted} size={fs(1.1)} strokeWidth={1.75} />
              </PressLink>
            ))}
          </View>
          {g.hits.length > LIMIT ? <T v="meta" tone="muted" style={{ marginTop: 6 }}>আরও আছে। আরেকটি শব্দ লিখলে খুঁজে পাওয়া সহজ হবে।</T> : null}
        </View>
      ))}
    </Screen>
  );
}
