import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { View } from 'react-native';
import type { YTHandle, YTProps } from './YouTubePlayer.types';

/**
 * Official YouTube IFrame API, controls hidden (our own controls drive it). YouTube attribution stays inside
 * the player as required by the YouTube API terms.
 */
declare global { interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void } }
let apiPromise: Promise<any> | null = null;
function loadApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  apiPromise ??= new Promise(resolve => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(window.YT); };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(s);
  });
  return apiPromise;
}

export const YouTubePlayer = forwardRef<YTHandle, YTProps>(function YouTubePlayer({ videoId, rate, onReady, onPlayingChange }, ref) {
  const host = useRef<any>(null);
  const player = useRef<any>(null);
  useImperativeHandle(ref, () => ({
    play: () => player.current?.playVideo?.(),
    pause: () => player.current?.pauseVideo?.(),
    seekTo: s => player.current?.seekTo?.(s, true),
    getCurrentTime: async () => player.current?.getCurrentTime?.() ?? 0,
    getDuration: async () => player.current?.getDuration?.() ?? 0,
  }));
  useEffect(() => {
    let cancelled = false;
    loadApi().then(YT => {
      if (cancelled || !host.current) return;
      const el = document.createElement('div');
      host.current.appendChild(el);
      player.current = new YT.Player(el, {
        videoId, width: '100%', height: '100%',
        playerVars: { controls: 0, rel: 0, playsinline: 1, modestbranding: 1, iv_load_policy: 3, cc_load_policy: 0, hl: 'bn' },
        events: {
          onReady: () => onReady?.(),
          onStateChange: (e: any) => onPlayingChange?.(e.data === 1),
        },
      });
    });
    return () => { cancelled = true; player.current?.destroy?.(); player.current = null; if (host.current) host.current.innerHTML = ''; };
  }, [videoId]);
  useEffect(() => { player.current?.setPlaybackRate?.(rate); }, [rate]);
  return <View ref={host} style={{ position: 'absolute', inset: 0 as never, width: '100%', height: '100%' }} />;
});
