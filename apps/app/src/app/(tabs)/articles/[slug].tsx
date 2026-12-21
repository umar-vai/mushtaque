import { View } from 'react-native';
import { Loading } from '@/components/Loading';
import { useLocalSearchParams } from 'expo-router';
import { useApi, type ArticleResponse } from '@/lib/api';
import { bnDate } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { Html } from '@/components/Html';
import { Empty } from '@/components/Empty';
import { SaveButton } from '@/components/SaveButton';

export default function ArticleScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, error } = useApi<ArticleResponse>(`/articles/${encodeURIComponent(slug)}`);
  return (
    <Screen maxWidth={700} header={<AppBar title={data?.title ?? ''} subtitle={data ? bnDate(new Date(data.publishedAt), { weekday: false, year: true }) : undefined} back />}>
      {data ? <><SaveButton kind="article" refId={data.slug} title={data.title} /><View style={{ height: 16 }} /><Html html={data.body} /></> : error ? <Empty title="প্রবন্ধটি পাওয়া যায়নি" /> : <Loading />}
    </Screen>
  );
}
