import { useEffect, useRef, useState } from 'react';
import { Loading } from '@/components/Loading';
import { Share, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Share2 } from '@/components/icons';
import type { Bayan } from '@drmushtaque/shared';
import { useTheme } from '@/theme/ThemeProvider';
import { useApi, type BayansResponse } from '@/lib/api';
import { bn, bnDate, durationBn } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { Frame } from '@/components/Frame';
import { Poster } from '@/components/Poster';
import { Button } from '@/components/Button';
import { AudioBayan } from '@/components/AudioBayan';
import { PlayerControls } from '@/components/PlayerControls';
import { SectionTitle } from '@/components/Ornament';
import { Empty } from '@/components/Empty';
import { T } from '@/components/T';
import { YouTubePlayer } from '@/components/YouTubePlayer';
import type { YTHandle } from '@/components/YouTubePlayer.types';
import { PressLink } from '@/components/PressLink';
import { SaveButton } from '@/components/SaveButton';

export default function BayanPlayer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c, fs } = useTheme();
  const { data } = useApi<BayansResponse>('/bayans');
  const list = data?.items ?? [];
  const listed = list.find(x => String(x.id) === id);
  // Older than the latest 60: ask for this one bayan.
  const single = useApi<Bayan>(data && !listed ? `/bayans/${encodeURIComponent(id)}` : null);
  const b = listed ?? (String(single.data?.id) === id ? single.data : undefined);
  const yt = useRef<YTHandle>(null);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [pos, setPos] = useState(0);
  const [dur, setDur] = useState(b?.durationSec ?? 0);

  useEffect(() => {
    setPos(0); setDur(0);
    const t = setInterval(async () => {
      if (!yt.current) return;
      setPos(await yt.current.getCurrentTime());
      const d = await yt.current.getDuration();
      if (d) setDur(d);
    }, 500);
    return () => clearInterval(t);
  }, [id]);

  if (!b && (!data || single.loading)) return <Screen header={<AppBar title="বয়ান" back />}><Loading /></Screen>;
  if (!b) return <Screen header={<AppBar title="বয়ান" back />}><Empty title="বয়ানটি পাওয়া যায়নি" body="লিস্টে ফিরে গিয়ে আবার চেষ্টা করুন।" /></Screen>;

  const meta = [b.place, bnDate(new Date(b.recordedAt ?? b.publishedAt), { weekday: false })].filter(Boolean).join(' · ');

  return (
    <Screen header={<AppBar title="বয়ান" subtitle={meta} back />}>
      {b.kind === 'audio' ? <AudioBayan key={b.id} b={b} /> : (
        <>
          <Frame style={{ overflow: 'hidden' }}>
            <Poster>{b.youtubeId ? <YouTubePlayer ref={yt} videoId={b.youtubeId} rate={rate} onPlayingChange={setPlaying} /> : null}</Poster>
          </Frame>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 6 }}>
            <T v="label" tone="muted">ইউটিউব থেকে প্লে হচ্ছে</T>
          </View>
          <T v="section" style={{ marginTop: 14, marginBottom: 4, fontSize: fs(1.22) }}>{b.title}</T>
          <PlayerControls playing={playing} position={pos} duration={dur} rate={rate}
            onToggle={() => (playing ? yt.current?.pause() : yt.current?.play())}
            onSeek={s => { yt.current?.seekTo(s); setPos(s); }} onRate={setRate} />
        </>
      )}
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
