import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import type { Bayan } from '@drmushtaque/shared';
import { fileUrl } from '@/lib/api';
import { Frame } from './Frame';
import { Poster } from './Poster';
import { PlayerControls } from './PlayerControls';
import { T } from './T';

/** Audio bayan from our own storage. On phones it keeps playing with the screen off, with lock-screen controls. */
export function AudioBayan({ b }: { b: Bayan }) {
  const player = useAudioPlayer(b.audioKey ? fileUrl(b.audioKey) : null, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);
  const [rate, setRate] = useState(1);

  useEffect(() => {
    if (Platform.OS !== 'web') setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
  }, []);

  const toggle = () => {
    if (status.playing) { player.pause(); return; }
    if (Platform.OS !== 'web') player.setActiveForLockScreen(true, { title: b.title, artist: 'ড. মুশতাক আহমদ' }, { showSeekBackward: true, showSeekForward: true });
    if (status.didJustFinish || (status.duration && status.currentTime >= status.duration)) player.seekTo(0);
    player.setPlaybackRate(rate);
    player.play();
  };

  return (
    <View>
      <Frame style={{ overflow: 'hidden' }}><Poster /></Frame>
      <T v="section" style={{ marginTop: 14, marginBottom: 4 }}>{b.title}</T>
      {status.error ? <T tone="muted">অডিওটি প্লে করা যায়নি। ইন্টারনেট চেক করে আবার চেষ্টা করুন।</T> : !status.isLoaded ? <T v="meta" tone="muted">অডিও লোড হচ্ছে…</T> : null}
      <PlayerControls playing={status.playing} position={status.currentTime} duration={status.duration || b.durationSec || 0} rate={rate}
        onToggle={toggle} onSeek={s => { player.seekTo(s); }} onRate={r => { setRate(r); player.setPlaybackRate(r); }} />
    </View>
  );
}
