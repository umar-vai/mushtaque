export type YTHandle = {
  play: () => void;
  pause: () => void;
  seekTo: (sec: number) => void;
  getCurrentTime: () => Promise<number>;
  getDuration: () => Promise<number>;
};
export type YTProps = {
  videoId: string;
  rate: number;
  onReady?: () => void;
  onPlayingChange?: (playing: boolean) => void;
};
