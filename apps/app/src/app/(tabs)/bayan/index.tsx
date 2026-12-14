import { useState } from 'react';
import { TextInput, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Headphones, Layers, PlayCircle, Search, Video } from '@/components/icons';
import { cardShadow, desktopBreakpoint, radius } from '@drmushtaque/ui';
import { useApi, type BayansResponse } from '@/lib/api';
import { bn } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { Atmosphere, GlobalHeader, PageHero } from '@/components/Bento';
import { FeaturedBayan, LectureRow } from '@/components/BayanCard';
import { Chip } from '@/components/Button';
import { Empty } from '@/components/Empty';
import { SectionTitle } from '@/components/Ornament';
import { Enter, Placeholder } from '@/components/Motion';
import { useTheme } from '@/theme/ThemeProvider';

type Kind = 'all' | 'video' | 'audio';
const FILTER_ICON = { all: Layers, video: Video, audio: Headphones };
const KIND_NAME: Record<Kind, string> = { all: 'সব', video: 'ভিডিও', audio: 'অডিও' };

/** বয়ান library: title card, search, kind filter (also from home: /bayan?kind=video|audio), newest as a featured card. */
export default function BayanList() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const kind: Kind = params.kind === 'video' || params.kind === 'audio' ? params.kind : 'all';
  const setKind = (k: Kind) => router.setParams({ kind: k === 'all' ? undefined : k });
  const { data, loading } = useApi<BayansResponse>(kind === 'all' ? '/bayans' : `/bayans?kind=${kind}`);
  const { c, fs, f } = useTheme();
  const { width } = useWindowDimensions();
  const twoCols = width >= desktopBreakpoint;
  const [q, setQ] = useState('');
  const all = data?.items ?? [];
  const query = q.trim().toLowerCase();
  const items = query ? all.filter(b => `${b.title} ${b.place ?? ''}`.toLowerCase().includes(query)) : all;
  const [featured, ...rest] = items;
  const list = query ? items : rest;

  return (
    <Screen maxWidth={1100} header={<GlobalHeader />}>
      <PageHero title={kind === 'all' ? 'বয়ান' : `${KIND_NAME[kind]} বয়ান`} Icon={PlayCircle}
        subtitle={all.length ? `ড. মুশতাক আহমদের ${bn(all.length)}টি ${kind === 'all' ? '' : KIND_NAME[kind] + ' '}বয়ান` : 'ড. মুশতাক আহমদের বয়ান'} />
      <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, borderWidth: 1, borderColor: c.line2, borderRadius: radius.full, paddingHorizontal: 16, backgroundColor: c.surface, overflow: 'hidden' }, cardShadow]}>
        <Atmosphere variant="surface" opacity={0.84} />
        <View><Search color={c.primaryText} size={22} strokeWidth={2} /></View>
        <TextInput value={q} onChangeText={setQ} placeholder="বয়ান খুঁজুন (শিরোনাম, স্থান)" placeholderTextColor={c.muted} accessibilityLabel="বয়ান খুঁজুন"
          style={{ position: 'relative', flex: 1, minWidth: 0, fontFamily: f.body, fontSize: fs(1), color: c.ink, minHeight: 48 }} />
      </View>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, marginTop: 12, marginBottom: 12 }}>
        {(['all', 'video', 'audio'] as const).map(k => {
          const Icon = FILTER_ICON[k];
          return <View key={k} style={{ flex: 1 }}><Chip label={KIND_NAME[k]} selected={kind === k} onPress={() => setKind(k)}
            icon={<Icon color={kind === k ? c.onPrimary : c.primaryText} size={19} strokeWidth={2} />} /></View>;
        })}
      </View>

      {!loading && !items.length ? (
        query ? <Empty title="কোনো বয়ান মেলেনি" body="অন্য শব্দ লিখে খুঁজুন।" /> : <Empty title="বয়ান যুক্ত হচ্ছে" body="হযরতের বাছাই করা বয়ান শিগগিরই এখানে দেখা যাবে।" />
      ) : null}
      {loading && !items.length ? (
        <View style={{ gap: 10 }}>{[0, 1, 2].map(i => <Placeholder key={i} style={{ height: 88, borderRadius: radius.lg, backgroundColor: c.surface2 }} />)}</View>
      ) : null}
      {featured && !query ? <Enter><FeaturedBayan b={featured} label="সর্বশেষ বয়ান" /></Enter> : null}
      {list.length ? <SectionTitle>{query ? 'খোঁজার ফলাফল' : 'সাম্প্রতিক বয়ান'}</SectionTitle> : null}
      <View style={{ flexDirection: twoCols ? 'row' : 'column', flexWrap: 'wrap', gap: 10 }}>
        {list.map((b, i) => (
          <Enter key={`${kind}-${b.id}`} index={i} style={twoCols ? { width: '49%' } : undefined}><LectureRow b={b} /></Enter>
        ))}
      </View>
    </Screen>
  );
}
