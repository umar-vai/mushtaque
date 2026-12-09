import { useState } from 'react';
import { Loading } from '@/components/Loading';
import { View } from 'react-native';
import { useApi, type ArticleListItem, type Category } from '@/lib/api';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { ArticleRows } from '@/components/ArticleRows';
import { Chip } from '@/components/Button';
import { Empty } from '@/components/Empty';
import { OfflineNote } from '@/components/OfflineNote';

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
      {loading && !data ? <Loading /> : null}
      {!loading && !items.length ? <Empty title="প্রবন্ধ লোড হয়নি" body="ইন্টারনেট কানেকশন চেক করে আবার চেষ্টা করুন।" /> : null}
      <ArticleRows key={cat ?? 'all'} items={cat === null ? items : items.filter(a => a.categoryId === cat)} />
      <View style={{ height: 8 }} />
    </Screen>
  );
}
