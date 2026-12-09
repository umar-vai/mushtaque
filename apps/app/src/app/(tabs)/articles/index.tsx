import { useState } from 'react';
import { View } from 'react-native';
import { useApi, type ArticleListItem, type Category } from '@/lib/api';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { ArticleRows } from '@/components/ArticleRows';
import { Chip } from '@/components/Button';
import { Empty } from '@/components/Empty';
import { OfflineNote } from '@/components/OfflineNote';
import { T } from '@/components/T';

export default function Articles() {
  const { data, loading, offline } = useApi<{ items: ArticleListItem[] }>('/articles');
  const cats = useApi<{ items: Category[] }>('/categories').data?.items ?? [];
  const [cat, setCat] = useState<number | null>(null);
  const items = data?.items ?? [];
  const used = cats.filter(x => items.some(a => a.categoryId === x.id)); // never offer an empty category
  return (
    <Screen header={<AppBar title="প্রবন্ধ" back />}>
      <OfflineNote show={offline && !!items.length} />
      {used.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
          <Chip label="সব" selected={cat === null} onPress={() => setCat(null)} />
          {used.map(x => <Chip key={x.id} label={x.name} selected={cat === x.id} onPress={() => setCat(x.id)} />)}
        </View>
      ) : null}
      {loading && !data ? <T tone="muted">লোড হচ্ছে…</T> : null}
      {!loading && !items.length ? <Empty title="প্রবন্ধ আনা যায়নি" body="ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।" /> : null}
      <ArticleRows key={cat ?? 'all'} items={cat === null ? items : items.filter(a => a.categoryId === cat)} />
      <View style={{ height: 8 }} />
    </Screen>
  );
}
