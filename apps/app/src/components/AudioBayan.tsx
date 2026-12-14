import { useEffect, useState, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import type { Bayan } from '@drmushtaque/shared';
import { fileUrl } from '@/lib/api';
import { PlayerControls, SpeedButton } from './PlayerControls';
import { T } from './T';

/**
 * Audio bayan from our own storage. On phones it keeps playing with the screen off, with lock-screen controls.
 * `actions` (download, save) sit in one row beside the speed button.
 */
export function AudioBayan({ b, onPrev, onNext, actions }: { b: Bayan; onPrev?: () => void; onNext?: () => void; actions?: ReactNode }) {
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
      {status.error ? <T tone="muted">অডিওটি প্লে করা যায়নি। ইন্টারনেট চেক করে আবার চেষ্টা করুন।</T> : !status.isLoaded ? <T v="meta" tone="muted">অডিও লোড হচ্ছে…</T> : null}
      <PlayerControls playing={status.playing} position={status.currentTime} duration={status.duration || b.durationSec || 0}
        onToggle={toggle} onSeek={s => { player.seekTo(s); }} onPrev={onPrev} onNext={onNext} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <SpeedButton rate={rate} onRate={r => { setRate(r); player.setPlaybackRate(r); }} />
        {actions}
      </View>
    </View>
  );
}
