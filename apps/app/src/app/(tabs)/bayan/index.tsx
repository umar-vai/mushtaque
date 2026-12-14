import { useState } from 'react';
import { Image, TextInput, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { CalendarDays, Flame, Headphones, Layers, Play, Search, SlidersHorizontal, SquarePlay, Video } from '@/components/icons';
import { cardShadow, desktopBreakpoint, radius } from '@drmushtaque/ui';
import { useApi, type BayansResponse } from '@/lib/api';
import { bn, durationBn } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { Atmosphere, GlobalHeader, PageHero } from '@/components/Bento';
import { FeaturedBayan, LectureRow, ytThumb } from '@/components/BayanCard';
import { Poster } from '@/components/Poster';
import { Chip } from '@/components/Button';
import { Empty } from '@/components/Empty';
import { Enter, Placeholder, Tap } from '@/components/Motion';
import { T } from '@/components/T';
import { useTheme } from '@/theme/ThemeProvider';

type Kind = 'all' | 'video' | 'audio';
const KIND_NAME: Record<Kind, string> = { all: 'সব', video: 'ভিডিও', audio: 'অডিও' };
const SECTIONS = [
  { id: 'recent', name: 'সাম্প্রতিক', Icon: CalendarDays },
  { id: 'popular', name: 'জনপ্রিয়', Icon: Flame },
  { id: 'topics', name: 'বিষয়ভিত্তিক', Icon: Layers },
] as const;

export default function BayanList() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const kind: Kind = params.kind === 'video' || params.kind === 'audio' ? params.kind : 'all';
  const { data, loading } = useApi<BayansResponse>(kind === 'all' ? '/bayans' : `/bayans?kind=${kind}`);
  const { c, fs, f } = useTheme();
  const { width } = useWindowDimensions();
  const twoCols = width >= desktopBreakpoint;
  const [q, setQ] = useState('');
  const [showKinds, setShowKinds] = useState(kind !== 'all');
  const [section, setSection] = useState<(typeof SECTIONS)[number]['id']>('recent');
  const [topic, setTopic] = useState<string | null>(null);
  const query = q.trim().normalize('NFC').toLowerCase();
  const matching = (data?.items ?? []).filter(b => `${b.title} ${b.place ?? ''} ${b.topic ?? ''}`.normalize('NFC').toLowerCase().includes(query));
  const items = section === 'popular' ? matching.filter(b => b.popular) : section === 'topics' ? matching.filter(b => b.topic && (!topic || b.topic === topic)) : matching;
  const topics = new Map<string, typeof items>();
  for (const item of items) {
    if (!item.topic) continue;
    const group = topics.get(item.topic) ?? [];
    group.push(item);
    topics.set(item.topic, group);
  }
  const featured = !query && section === 'recent' ? items.find(b => b.featured) ?? items[0] : undefined;
  const groups = section === 'topics' && !topic;

  return (
    <Screen maxWidth={1100} header={<GlobalHeader />}>
      <PageHero title={kind === 'all' ? 'বয়ান' : `${KIND_NAME[kind]} বয়ান`} Icon={SquarePlay} subtitle="ড. মুশতাক আহমদের সকল বয়ান" />
      <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, borderWidth: 1, borderColor: c.line2, borderRadius: radius.full, paddingLeft: 14, paddingRight: 3, backgroundColor: c.surface, overflow: 'hidden' }, cardShadow]}>
        <View><Search color={c.primaryText} size={22} strokeWidth={2} /></View>
        <TextInput value={q} onChangeText={setQ} placeholder="বয়ান খুঁজুন (বিষয়, শিরোনাম)" placeholderTextColor={c.muted} accessibilityLabel="বয়ান খুঁজুন"
          style={{ position: 'relative', flex: 1, minWidth: 0, fontFamily: f.body, fontSize: fs(1), color: c.ink, minHeight: 48 }} />
        <Tap accessibilityRole="button" accessibilityLabel="ভিডিও ও অডিও ফিল্টার" aria-expanded={showKinds}
          onPress={() => setShowKinds(!showKinds)}
          style={{ width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
          <SlidersHorizontal color={c.primaryText} size={19} />
        </Tap>
      </View>
      <View style={{ flexDirection: 'row', gap: 6, marginVertical: 8 }}>
        {SECTIONS.map(({ id, name, Icon }) => (
          <View key={id} style={{ flex: id === 'topics' ? 1.2 : 1, minWidth: 0 }}>
            <Chip label={name} selected={section === id} onPress={() => { setSection(id); setTopic(null); }}
              icon={<Icon color={section === id ? c.onPrimary : c.primaryText} size={18} strokeWidth={2} />} />
          </View>
        ))}
      </View>
      {showKinds || topic ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
        {(['all', 'video', 'audio'] as const).map(k => {
          const Icon = k === 'all' ? Layers : k === 'audio' ? Headphones : Video;
          return <Tap key={k} accessibilityRole="button" aria-pressed={k === kind} onPress={() => { setTopic(null); router.setParams({ kind: k === 'all' ? undefined : k }); }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 48, paddingHorizontal: 9 }}>
            <Icon size={15} color={c.primaryText} />
            <T v="label" tone={kind === k ? 'primary' : 'muted'} style={{ textDecorationLine: k === kind ? 'underline' : 'none' }}>{KIND_NAME[k]}</T>
          </Tap>;
        })}
        {topic ? <Chip label={`${topic} · সব বিষয়`} selected onPress={() => setTopic(null)} /> : null}
      </View> : null}
      {section === 'popular' ? <T v="meta" tone="muted" style={{ marginBottom: 8 }}>সম্পাদকের বাছাই করা বয়ান</T> : null}
      {featured ? <Enter style={{ marginBottom: 9 }}><FeaturedBayan b={featured} label={featured.featured ? 'নির্বাচিত বয়ান' : 'সর্বশেষ বয়ান'} /></Enter> : null}
      {!loading && !items.length ? (
        query ? <Empty title="কোনো বয়ান মেলেনি" body="অন্য শব্দ লিখে খুঁজুন।" />
          : section === 'recent' ? <Empty title="বয়ান যুক্ত হচ্ছে" body="হযরতের বাছাই করা বয়ান শিগগিরই এখানে দেখা যাবে।" />
          : <Empty title={section === 'topics' ? 'বিষয়ভিত্তিক বয়ান যুক্ত হচ্ছে' : 'জনপ্রিয় বয়ান যুক্ত হচ্ছে'} />
      ) : null}
      {loading && !items.length ? <View style={{ gap: 8 }}>{[0, 1, 2].map(i => <Placeholder key={i} style={{ height: 63, borderRadius: radius.lg, backgroundColor: c.surface2 }} />)}</View> : null}
      <View style={{ flexDirection: twoCols ? 'row' : 'column', flexWrap: 'wrap', gap: 7 }}>
        {groups ? [...topics].map(([name, entries]) => {
          const video = entries.find(b => b.youtubeId)?.youtubeId;
          const duration = entries.every(b => b.durationSec != null) ? durationBn(entries.reduce((sum, b) => sum + (b.durationSec ?? 0), 0)) : null;
          return (
            <Tap key={name} accessibilityRole="button" onPress={() => setTopic(name)}
              style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 5, paddingRight: 9, minHeight: 60, borderRadius: radius.md, borderWidth: 1, borderColor: c.surface, overflow: 'hidden', backgroundColor: c.sageSoft, width: twoCols ? '49%' : '100%' }, cardShadow]}>
              <Atmosphere variant="sage" />
              <View style={{ width: 89, borderRadius: radius.sm, overflow: 'hidden' }}><Poster>{video ? <Image source={{ uri: ytThumb(video) }} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" /> : null}</Poster></View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <T v="cardTitle">{name}</T>
                <T v="meta" tone="ink2">{duration ? `${duration} · ` : ''}{bn(entries.length)}টি বয়ান</T>
              </View>
              <View style={{ backgroundColor: c.primarySoft, padding: 8, borderRadius: radius.md }}><Play color={c.primaryText} fill={c.primaryText} size={17} /></View>
            </Tap>
          );
        }) : items.filter(b => b.id !== featured?.id).map((b, i) => (
          <Enter key={b.id} index={i} style={twoCols ? { width: '49%' } : undefined}><LectureRow b={b} /></Enter>
        ))}
      </View>
    </Screen>
  );
}
