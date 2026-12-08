import { View } from 'react-native';
import { useApi, type ScheduleResponse } from '@/lib/api';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { ScheduleCard } from '@/components/ScheduleCard';
import { Empty } from '@/components/Empty';
import { Enter } from '@/components/Motion';

export default function Schedule() {
  const { data, loading } = useApi<ScheduleResponse>('/schedule');
  const items = data?.items ?? [];
  return (
    <Screen header={<AppBar title="সফরসূচি" subtitle="হযরতের আগামী মজলিস ও সফর" back />}>
      {!loading && !items.length ? <Empty title="নতুন সফরসূচি শীঘ্রই" body="তারিখ নির্ধারিত হলে এখানে জানানো হবে।" /> : null}
      <View style={{ gap: 16 }}>{items.map((e, i) => <Enter key={e.id} index={i}><ScheduleCard e={e} /></Enter>)}</View>
    </Screen>
  );
}
