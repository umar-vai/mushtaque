import { useLocalSearchParams } from 'expo-router';
import { useApi, type PageResponse } from '@/lib/api';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { Html } from '@/components/Html';
import { Empty } from '@/components/Empty';
import { T } from '@/components/T';

export default function PageScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, error } = useApi<PageResponse>(`/pages/${encodeURIComponent(slug)}`);
  return (
    <Screen header={<AppBar title={data?.title ?? ''} back />}>
      {error ? <Empty title="পাতাটি পাওয়া যায়নি" body="হয়তো সরিয়ে নেওয়া হয়েছে।" /> : !data ? <T tone="muted">লোড হচ্ছে…</T> : <Html html={data.body} />}
    </Screen>
  );
}
