import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { View } from 'react-native';
import YoutubeIframe, { type YoutubeIframeRef } from 'react-native-youtube-iframe';
import type { YTHandle, YTProps } from './YouTubePlayer.types';

/** Native: official embed in a WebView (react-native-youtube-iframe), YouTube controls hidden. */
export const YouTubePlayer = forwardRef<YTHandle, YTProps>(function YouTubePlayer({ videoId, rate, onReady, onPlayingChange }, ref) {
  const yt = useRef<YoutubeIframeRef>(null);
  const [play, setPlay] = useState(false);
  const [w, setW] = useState(0);
  useImperativeHandle(ref, () => ({
    play: () => setPlay(true),
    pause: () => setPlay(false),
    seekTo: s => yt.current?.seekTo(s, true),
    getCurrentTime: async () => (await yt.current?.getCurrentTime()) ?? 0,
    getDuration: async () => (await yt.current?.getDuration()) ?? 0,
  }));
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} onLayout={e => setW(e.nativeEvent.layout.width)}>
      {w ? (
        <YoutubeIframe
          ref={yt}
          videoId={videoId}
          width={w}
          height={(w * 9) / 16}
          play={play}
          playbackRate={rate}
          onReady={onReady}
          onChangeState={(s: string) => { const p = s === 'playing'; onPlayingChange?.(p); if (s === 'paused' || s === 'ended') setPlay(false); }}
          initialPlayerParams={{ controls: false, modestbranding: true, rel: false, iv_load_policy: 3, preventFullScreen: false }}
        />
      ) : null}
    </View>
  );
});
