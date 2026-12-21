import { useLocalSearchParams } from 'expo-router';
import { Loading } from '@/components/Loading';
import { useApi, type ArticleListItem, type Category, type PageResponse } from '@/lib/api';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { ArticleRows } from '@/components/ArticleRows';
import { Html } from '@/components/Html';
import { Empty } from '@/components/Empty';

/** The old site's topic pages are only a heading: list the articles filed under the category with the same slug. */
function TopicArticles({ categoryId }: { categoryId: number }) {
  const { data } = useApi<{ items: ArticleListItem[] }>('/articles');
  if (!data) return <Loading />;
  const items = data.items.filter(a => a.categoryId === categoryId);
  return items.length ? <ArticleRows items={items} /> : <Empty title="এই বিষয়ে এখনো প্রবন্ধ অ্যাড হয়নি" body="নতুন লেখা পাবলিশ হলে এখানে দেখা যাবে।" />;
}

export default function PageScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, error } = useApi<PageResponse>(`/pages/${encodeURIComponent(slug)}`);
  const category = useApi<{ items: Category[] }>('/categories').data?.items.find(x => x.slug === slug);
  return (
    <Screen maxWidth={700} header={<AppBar title={data?.title ?? ''} back />}>
      {data ? <Html html={data.body} /> : error ? <Empty title="পেজটি পাওয়া যায়নি" body="হয়তো সরিয়ে নেওয়া হয়েছে।" /> : <Loading />}
      {data && category ? <TopicArticles categoryId={category.id} /> : null}
    </Screen>
  );
}
