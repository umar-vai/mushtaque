import { useLocalSearchParams } from 'expo-router';
import { useApi, type ArticleListItem, type Category, type PageResponse } from '@/lib/api';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { ArticleRows } from '@/components/ArticleRows';
import { Html } from '@/components/Html';
import { Empty } from '@/components/Empty';
import { T } from '@/components/T';

/** The old site's topic pages are only a heading: list the articles filed under the category with the same slug. */
function TopicArticles({ categoryId }: { categoryId: number }) {
  const { data } = useApi<{ items: ArticleListItem[] }>('/articles');
  if (!data) return <T tone="muted">লোড হচ্ছে…</T>;
  const items = data.items.filter(a => a.categoryId === categoryId);
  return items.length ? <ArticleRows items={items} /> : <Empty title="এই বিষয়ে এখনো প্রবন্ধ যোগ হয়নি" body="নতুন লেখা প্রকাশ হলে এখানে দেখা যাবে।" />;
}

export default function PageScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, error } = useApi<PageResponse>(`/pages/${encodeURIComponent(slug)}`);
  const category = useApi<{ items: Category[] }>('/categories').data?.items.find(x => x.slug === slug);
  return (
    <Screen header={<AppBar title={data?.title ?? ''} back />}>
      {data ? <Html html={data.body} /> : error ? <Empty title="পাতাটি পাওয়া যায়নি" body="হয়তো সরিয়ে নেওয়া হয়েছে।" /> : <T tone="muted">লোড হচ্ছে…</T>}
      {data && category ? <TopicArticles categoryId={category.id} /> : null}
    </Screen>
  );
}
