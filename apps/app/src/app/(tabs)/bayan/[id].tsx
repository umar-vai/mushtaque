import { useEffect, useRef, useState } from 'react';
import { Pressable, Share, View, type LayoutChangeEvent, type GestureResponderEvent } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Pause, Play, RotateCcw, RotateCw, Share2 } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { useApi, type BayansResponse } from '@/lib/api';
import { bn, bnDate, durationBn } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { Frame } from '@/components/Frame';
import { Poster } from '@/components/Poster';
import { Button, Chip } from '@/components/Button';
import { SectionTitle } from '@/components/Ornament';
import { Empty } from '@/components/Empty';
import { T } from '@/components/T';
import { YouTubePlayer } from '@/components/YouTubePlayer';
import type { YTHandle } from '@/components/YouTubePlayer.types';
import { PressLink } from '@/components/PressLink';
import { SaveButton } from '@/components/SaveButton';

const SPEEDS = [0.75, 1, 1.25, 1.5];

export default function BayanPlayer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c, fs } = useTheme();
  const { data } = useApi<BayansResponse>('/bayans');
  const list = data?.items ?? [];
  const b = list.find(x => String(x.id) === id);
  const yt = useRef<YTHandle>(null);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [pos, setPos] = useState(0);
  const [dur, setDur] = useState(b?.durationSec ?? 0);
  const [trackW, setTrackW] = useState(1);

  useEffect(() => {
    const t = setInterval(async () => {
      if (!yt.current) return;
      setPos(await yt.current.getCurrentTime());
      const d = await yt.current.getDuration();
      if (d) setDur(d);
    }, 500);
    return () => clearInterval(t);
  }, [id]);

  if (!data) return <Screen header={<AppBar title="বয়ান" back />}><T tone="muted">লোড হচ্ছে…</T></Screen>;
  if (!b) return <Screen header={<AppBar title="বয়ান" back />}><Empty title="বয়ানটি পাওয়া যায়নি" body="তালিকায় ফিরে গিয়ে আবার চেষ্টা করুন।" /></Screen>;

  const seek = (s: number) => { const v = Math.max(0, Math.min(dur || s, s)); yt.current?.seekTo(v); setPos(v); };
  const pct = dur ? Math.min(100, (pos / dur) * 100) : 0;
  const onTrack = (e: GestureResponderEvent) => dur && seek((e.nativeEvent.locationX / trackW) * dur);
  const meta = [b.place, bnDate(new Date(b.recordedAt ?? b.publishedAt), { weekday: false })].filter(Boolean).join(' · ');

  return (
    <Screen header={<AppBar title="বয়ান" subtitle={meta} back />}>
      <Frame style={{ overflow: 'hidden' }}>
        <Poster>{b.youtubeId ? <YouTubePlayer ref={yt} videoId={b.youtubeId} rate={rate} onPlayingChange={setPlaying} /> : null}</Poster>
      </Frame>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 6 }}>
        <T v="label" tone="muted">ইউটিউব থেকে চালানো হচ্ছে</T>
      </View>

      <T v="section" style={{ marginTop: 14, marginBottom: 4, fontSize: fs(1.22) }}>{b.title}</T>

      <Pressable accessibilityRole="adjustable" accessibilityLabel="ভিডিওর অবস্থান" accessibilityValue={{ min: 0, max: Math.round(dur), now: Math.round(pos) }}
        onLayout={(e: LayoutChangeEvent) => setTrackW(e.nativeEvent.layout.width)} onPress={onTrack}
        style={{ height: 48, justifyContent: 'center' }}>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: c.surface2 }}>
          <View style={{ width: `${pct}%`, height: 6, borderRadius: 3, backgroundColor: c.primary2 }} />
        </View>
        <View style={{ position: 'absolute', left: `${pct}%`, marginLeft: -13, width: 26, height: 26, borderRadius: 13, backgroundColor: c.primary2, borderWidth: 3, borderColor: c.surface }} />
      </Pressable>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: -6 }}>
        <T v="meta" tone="ink2">{durationBn(Math.floor(pos)) || '০:০০'}</T>
        <T v="meta" tone="ink2">{durationBn(Math.floor(dur))}</T>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 28, marginVertical: 10 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="১০ সেকেন্ড পিছনে" onPress={() => seek(pos - 10)} style={{ alignItems: 'center', minWidth: 64, minHeight: 56, justifyContent: 'center' }}>
          <RotateCcw color={c.ink2} size={28} strokeWidth={1.75} />
          <T v="label" tone="ink2">১০ সে. পিছনে</T>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={playing ? 'থামান' : 'চালান'} onPress={() => (playing ? yt.current?.pause() : yt.current?.play())}
          style={({ pressed }) => ({ width: 72, height: 72, borderRadius: 36, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1 })}>
          {playing ? <Pause color={c.onPrimary} fill={c.onPrimary} size={30} /> : <Play color={c.onPrimary} fill={c.onPrimary} size={30} style={{ marginLeft: 3 }} />}
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="১০ সেকেন্ড সামনে" onPress={() => seek(pos + 10)} style={{ alignItems: 'center', minWidth: 64, minHeight: 56, justifyContent: 'center' }}>
          <RotateCw color={c.ink2} size={28} strokeWidth={1.75} />
          <T v="label" tone="ink2">১০ সে. সামনে</T>
        </Pressable>
      </View>

      <View accessibilityRole="radiogroup" accessibilityLabel="গতি" style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <T tone="ink2" style={{ marginRight: 4 }}>গতি</T>
        {SPEEDS.map(s => <View key={s} style={{ flex: 1 }}><Chip label={`${bn(s)}×`} selected={rate === s} onPress={() => setRate(s)} /></View>)}
      </View>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
        <Button kind="secondary" label="শেয়ার" icon={<Share2 color={c.ink} size={fs(1.2)} strokeWidth={1.75} />}
          onPress={() => Share.share({ message: `${b.title}\nhttps://drmushtaque.com/bayan/${b.id}` })} />
      </View>
      <View style={{ marginTop: 10 }}><SaveButton kind="bayan" refId={String(b.id)} title={b.title} /></View>

      {list.length > 1 ? (
        <>
          <SectionTitle>আরও বয়ান</SectionTitle>
          {list.slice(0, 12).map((x, i) => {
            const on = x.id === b.id;
            return (
              <PressLink key={x.id} href={{ pathname: '/bayan/[id]', params: { id: String(x.id) } }} style={{ flexDirection: 'row', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.line, minHeight: 56 }}>
                  <T tone={on ? 'primary' : 'muted'} style={{ width: 28 }}>{bn(i + 1)}</T>
                  <View style={{ flex: 1 }}>
                    <T v="bodyMedium" tone={on ? 'primary' : 'ink'}>{x.title}</T>
                    {x.place ? <T v="meta" tone="muted">{x.place}</T> : null}
                  </View>
                  <T v="meta" tone="ink2">{durationBn(x.durationSec)}</T>
                </PressLink>
            );
          })}
        </>
      ) : null}
    </Screen>
  );
}
