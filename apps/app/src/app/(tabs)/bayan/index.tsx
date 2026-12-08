import { useState } from 'react';
import { View } from 'react-native';
import { useApi, type BayansResponse } from '@/lib/api';
import { bn } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { BayanCard } from '@/components/BayanCard';
import { Chip } from '@/components/Button';
import { Empty } from '@/components/Empty';
import { SectionTitle } from '@/components/Ornament';

export default function BayanList() {
  const [kind, setKind] = useState<'all' | 'video' | 'audio'>('all');
  const { data, loading } = useApi<BayansResponse>(kind === 'all' ? '/bayans' : `/bayans?kind=${kind}`);
  const items = data?.items ?? [];
  return (
    <Screen header={<AppBar title="বয়ান" subtitle={items.length ? `${bn(items.length)}টি বয়ান` : 'ভিডিও ও অডিও'} />}>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
        <Chip label="সব" selected={kind === 'all'} onPress={() => setKind('all')} />
        <Chip label="ভিডিও" selected={kind === 'video'} onPress={() => setKind('video')} />
        <Chip label="অডিও" selected={kind === 'audio'} onPress={() => setKind('audio')} />
      </View>
      <SectionTitle>সাম্প্রতিক বয়ান</SectionTitle>
      {!loading && !items.length ? <Empty title="বয়ান যুক্ত হচ্ছে" body="হযরতের ইউটিউব চ্যানেলে নতুন বয়ান এলে এখানে নিজে থেকেই দেখা যাবে।" /> : null}
      <View style={{ gap: 20 }}>{items.map(b => <BayanCard key={b.id} b={b} />)}</View>
    </Screen>
  );
}
