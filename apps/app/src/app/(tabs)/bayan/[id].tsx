import { useEffect, useRef, useState } from 'react';
import { Linking, Platform, Share, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { BookText, ChevronLeft, ChevronRight, Download, Headphones, Layers, Pencil, Share2, Video } from '@/components/icons';
import type { Bayan } from '@drmushtaque/shared';
import { cardShadow, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { fileUrl, useApi, type BayansResponse } from '@/lib/api';
import { bnDate } from '@/lib/bn';
import { Loading } from '@/components/Loading';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { MosqueIcon } from '@/components/EditorialIcons';
import { Poster } from '@/components/Poster';
import { Button, Chip } from '@/components/Button';
import { AudioBayan } from '@/components/AudioBayan';
import { PlayerControls, SpeedButton } from '@/components/PlayerControls';
import { SectionTitle } from '@/components/Ornament';
import { Empty } from '@/components/Empty';
import { T } from '@/components/T';
import { YouTubePlayer } from '@/components/YouTubePlayer';
import type { YTHandle } from '@/components/YouTubePlayer.types';
import { PressLink } from '@/components/PressLink';
import { SaveButton } from '@/components/SaveButton';
import { BayanNotes } from '@/components/BayanNotes';
import { LectureRow } from '@/components/BayanCard';
import { Atmosphere, Domes, GlobalHeader, Pattern, Pill } from '@/components/Bento';

/** Square cover for an audio bayan (no thumbnail exists): deep green with the dome outline. */
function AudioCover() {
  const { c, fs } = useTheme();
  const size = Math.min(100, fs(5));
  return (
    <View aria-hidden style={{ width: size, height: size, borderRadius: radius.lg, backgroundColor: c.hero, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <Atmosphere variant="hero" />
      <Domes color={c.onHero} height={size / 2.4} style={{ right: 0, left: 0, alignItems: 'center', opacity: 0.25 }} />
      <View><MosqueIcon color={c.onHero} size={size * 0.60} /></View>
    </View>
  );
}

export default function BayanPlayer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useApi<BayansResponse>('/bayans');
  const list = data?.items ?? [];
  const listed = list.find(x => String(x.id) === id);
  // Older than the latest 60: ask for this one bayan.
  const single = useApi<Bayan>(data && !listed ? `/bayans/${encodeURIComponent(id)}` : null);
  const b = listed ?? (String(single.data?.id) === id ? single.data : undefined);
  if (!b && (!data || single.loading)) return <Screen header={<AppBar title="বয়ান" back />}><Loading /></Screen>;
  if (!b) return <Screen header={<AppBar title="বয়ান" back />}><Empty title="বয়ানটি পাওয়া যায়নি" body="লিস্টে ফিরে গিয়ে আবার চেষ্টা করুন।" /></Screen>;
  return <BayanPlayback key={b.id} b={b} list={list} />;
}

function BayanPlayback({ b, list }: { b: Bayan; list: Bayan[] }) {
  const { c, fs, scale } = useTheme();
  const yt = useRef<YTHandle>(null);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [pos, setPos] = useState(0);
  const [tab, setTab] = useState<'summary' | 'notes' | 'related'>('summary');
  const [dur, setDur] = useState(b.durationSec ?? 0);

  useEffect(() => {
    if (b.kind !== 'video') return;
    let active = true;
    const timer = setInterval(async () => {
      const player = yt.current;
      if (!player) return;
      const [position, duration] = await Promise.all([player.getCurrentTime(), player.getDuration()]);
      if (!active) return;
      setPos(position);
      if (duration) setDur(duration);
    }, 500);
    return () => { active = false; clearInterval(timer); };
  }, [b.kind]);

  const meta = [b.place, bnDate(new Date(b.recordedAt ?? b.publishedAt), { weekday: false })].filter(Boolean).join(' · ');
  const i = list.findIndex(x => x.id === b.id);
  const go = (x?: Bayan) => (x ? () => router.replace({ pathname: '/bayan/[id]', params: { id: String(x.id) } }) : undefined);
  const onPrev = i > 0 ? go(list[i - 1]) : undefined;
  const onNext = i >= 0 && i < list.length - 1 ? go(list[i + 1]) : undefined;
  const related = list.filter(x => x.id !== b.id).sort((a, z) => {
    const rank = (entry: Bayan) => b.topic && entry.topic === b.topic ? 0 : entry.kind === b.kind ? 1 : 2;
    return rank(a) - rank(z);
  }).slice(0, 8);
  const summary = b.summary?.split(/\r?\n/).map(line => line.trim()).filter(Boolean) ?? [];
  const audioUrl = b.kind === 'audio' && b.audioKey ? fileUrl(b.audioKey) : null;
  const icon = { color: c.ink, size: fs(1.25), strokeWidth: 1.75 };
  const save = <SaveButton kind="bayan" refId={String(b.id)} title={b.title} short />;
  const download = audioUrl ? (
    <View style={{ flex: 1 }}>
      <Button kind="secondary" compact label="ডাউনলোড" icon={<Download {...icon} />}
        onPress={() => (Platform.OS === 'web' ? window.open(audioUrl, '_blank') : Linking.openURL(audioUrl))} />
    </View>
  ) : null;
  const title = (
    <View style={{ flex: 1, gap: 6 }}>
      <T v="appTitle" accessibilityRole="header" style={{ fontSize: fs(1.45), lineHeight: fs(1.95) }}>{b.title}</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {b.kind === 'audio' ? <Headphones color={c.primaryText} size={fs(1)} strokeWidth={1.75} /> : <Video color={c.primaryText} size={fs(1)} strokeWidth={1.75} />}
        <Pill label={b.kind === 'audio' ? 'অডিও বয়ান' : 'ভিডিও বয়ান'} bg={c.primarySoft} fg={c.primaryText} />
      </View>
    </View>
  );

  return (
    <Screen header={<GlobalHeader />}>
      <View style={[{ padding: 14, gap: 12, borderRadius: radius.xl, backgroundColor: c.sage, borderWidth: 1, borderColor: c.line, overflow: 'hidden' }, cardShadow]}>
        <Atmosphere variant="sage" />
        <Pattern size={134} corner="tr" opacity={0.32} panel />
        {b.kind === 'audio' ? (
          <>
            <View style={{ flexDirection: scale >= 1.3 ? 'column' : 'row', gap: 14, alignItems: scale >= 1.3 ? 'stretch' : 'center' }}><AudioCover />{title}</View>
            <AudioBayan key={b.id} b={b} onPrev={onPrev} onNext={onNext} actions={<>{download}{save}</>} />
          </>
        ) : (
          <>
            <View style={{ borderRadius: radius.inner, overflow: 'hidden' }}>
              <Poster>{b.youtubeId ? <YouTubePlayer ref={yt} videoId={b.youtubeId} rate={rate} onPlayingChange={setPlaying} /> : null}</Poster>
            </View>
            <T v="label" tone="muted" style={{ marginTop: -4 }}>ইউটিউব থেকে প্লে হচ্ছে</T>
            {title}
            <View>
              <PlayerControls playing={playing} position={pos} duration={dur || b.durationSec || 0}
                onToggle={() => (playing ? yt.current?.pause() : yt.current?.play())}
                onSeek={s => { yt.current?.seekTo(s); setPos(s); }} onPrev={onPrev} onNext={onNext} />
              <View style={{ flexDirection: 'row', gap: 8 }}><SpeedButton rate={rate} onRate={setRate} />{save}</View>
            </View>
          </>
        )}
      </View>
      <View style={{ flexDirection: 'row', gap: 6, marginVertical: 12 }}>
        {([
          ['summary', 'সারাংশ', BookText], ['notes', 'নোট', Pencil], ['related', 'সম্পর্কিত', Layers],
        ] as const).map(([id, label, Icon]) => (
          <View key={id} style={{ flex: 1, minWidth: 0 }}>
            <Chip label={label} selected={tab === id} onPress={() => setTab(id)}
              icon={<Icon color={tab === id ? c.onPrimary : c.primaryText} size={18} />} />
          </View>
        ))}
      </View>
      {tab !== 'related' ? (
        <View style={[{ padding: 16, gap: 8, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line }, cardShadow]}>
          {tab === 'notes' ? <BayanNotes key={b.id} id={b.id} /> : (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <BookText size={20} color={c.primaryText} /><T v="cardTitle" accessibilityRole="header">বয়ানের সারাংশ</T>
              </View>
              {summary.length ? summary.map((line, index) => (
                <View key={index} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                  <View style={{ width: 7, height: 7, marginTop: 9, borderRadius: 4, backgroundColor: c.primary }} />
                  <T style={{ flex: 1 }}>{line}</T>
                </View>
              )) : <T v="meta" tone="muted">এই বয়ানের সারাংশ এখনও যোগ করা হয়নি।</T>}
            </>
          )}
        </View>
      ) : null}
      {tab !== 'notes' ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}><SectionTitle>সম্পর্কিত বয়ান</SectionTitle></View>
            <PressLink href="/bayan" style={{ flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 48, marginTop: 14, paddingLeft: 8 }}>
              <T v="bodyMedium" tone="primary">সব দেখুন</T>
              <ChevronRight color={c.primaryText} size={fs(1.1)} strokeWidth={1.75} />
            </PressLink>
          </View>
          <View style={{ gap: 10 }}>{related.map(x => <LectureRow key={x.id} b={x} />)}</View>
          {!related.length ? <T v="meta" tone="muted">সম্পর্কিত বয়ান এখনও নেই।</T> : null}
        </>
      ) : null}
      <T v="meta" tone="muted" style={{ marginTop: 10 }}>{meta}</T>
      <View style={{ flexDirection: 'row', marginTop: 10, gap: 8 }}>
        <Button kind="secondary" label="ফিরে যান" icon={<ChevronLeft {...icon} />}
          onPress={() => router.canGoBack() ? router.back() : router.replace('/bayan')} />
        <Button kind="secondary" label="শেয়ার করুন" icon={<Share2 {...icon} />}
          onPress={() => Share.share({ message: `${b.title}\nhttps://drmushtaque.com/bayan/${b.id}` })} />
      </View>

    </Screen>
  );
}
