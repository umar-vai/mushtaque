import { useState } from 'react';
import { Pressable, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import { Gauge, Pause, Play, RotateCcw, RotateCw, SkipBack, SkipForward } from '@/components/icons';
import { cardShadow, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { bn, durationBn } from '@/lib/bn';
import { T } from './T';
import { Atmosphere } from './Bento';
import { Tap } from './Motion';

const SPEEDS = [0.75, 1, 1.25, 1.5];

/** Speed as one button that steps through 0.75× → 1× → 1.25× → 1.5× (as in the reference "১.০× গতি"). */
export function SpeedButton({ rate, onRate }: { rate: number; onRate: (rate: number) => void }) {
  const { c, fs } = useTheme();
  const next = SPEEDS[(SPEEDS.indexOf(rate) + 1) % SPEEDS.length] ?? 1;
  return (
    <Tap accessibilityRole="button" accessibilityLabel={`গতি ${bn(rate)} গুণ, বদলাতে চাপুন`} onPress={() => onRate(next)}
      style={[{ flex: 1, minHeight: 52, borderRadius: radius.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 7, backgroundColor: c.sageSoft, borderWidth: 1, borderColor: c.line2 }, cardShadow]}>
      <Gauge color={c.ink} size={fs(1.3)} strokeWidth={1.75} />
      <View>
        <T v="label" style={{ fontVariant: ['tabular-nums'] }}>{bn(Number.isInteger(rate) ? rate.toFixed(1) : String(rate))}×</T>
        <T v="label" tone="ink2">গতি</T>
      </View>
    </Tap>
  );
}

/**
 * Player controls shared by video and audio bayans: progress bar, times, previous / −10s / play / +10s / next.
 * `onPrev`/`onNext` open the neighbouring bayan in the list (hidden at the ends).
 */
export function PlayerControls({ playing, position, duration, onToggle, onSeek, onPrev, onNext }: {
  playing: boolean; position: number; duration: number;
  onToggle: () => void; onSeek: (seconds: number) => void; onPrev?: () => void; onNext?: () => void;
}) {
  const { c } = useTheme();
  const [width, setWidth] = useState(1);
  const pct = duration ? Math.min(100, (position / duration) * 100) : 0;
  const seek = (s: number) => onSeek(Math.max(0, Math.min(duration || s, s)));
  const round = (label: string, onPress: (() => void) | undefined, icon: React.ReactNode, hint?: string) => (
    <Tap accessibilityRole="button" accessibilityLabel={label} disabled={!onPress} onPress={onPress}
      style={[{ width: 52, height: 52, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: c.sageSoft, borderWidth: 1, borderColor: c.line, opacity: onPress ? 1 : 0.35 }, cardShadow]}>
      {icon}
      {hint ? <T v="label" tone="ink2" style={{ fontSize: 11, lineHeight: 13 }}>{hint}</T> : null}
    </Tap>
  );
  return (
    <View>
      <Pressable accessibilityRole="adjustable" accessibilityLabel="প্লে পজিশন" accessibilityValue={{ min: 0, max: Math.round(duration), now: Math.round(position) }}
        onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
        onPress={(e: GestureResponderEvent) => { if (duration) seek((e.nativeEvent.locationX / width) * duration); }}
        style={{ height: 44, justifyContent: 'center' }}>
        <View pointerEvents="none" style={{ height: 8, borderRadius: 4, backgroundColor: c.surface2 }}>
          <View style={{ width: `${pct}%`, height: 8, borderRadius: 4, backgroundColor: c.primary }} />
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', left: `${pct}%`, marginLeft: -12, width: 24, height: 24, borderRadius: 12, backgroundColor: c.primary, borderWidth: 3, borderColor: c.surface }} />
      </Pressable>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: -6 }}>
        <T v="meta" tone="ink2" style={{ fontVariant: ['tabular-nums'] }}>{durationBn(Math.floor(position)) || '০:০০'}</T>
        <T v="meta" tone="ink2" style={{ fontVariant: ['tabular-nums'] }}>{durationBn(Math.floor(duration))}</T>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginVertical: 12, flexWrap: 'wrap' }}>
        {round('আগের বয়ান', onPrev, <SkipBack color={c.primaryText} fill={c.primaryText} size={22} />)}
        {round('১০ সেকেন্ড পিছনে', () => seek(position - 10), <RotateCcw color={c.ink2} size={20} strokeWidth={1.75} />, '১০')}
        <Tap accessibilityRole="button" accessibilityLabel={playing ? 'পজ' : 'প্লে'} onPress={onToggle}
          style={[{ width: 76, height: 76, borderRadius: 38, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', marginHorizontal: 2, overflow: 'hidden' }, cardShadow]}>
          <Atmosphere variant="hero" />
          <View>{playing ? <Pause color={c.onHero} fill={c.onHero} size={32} /> : <Play color={c.onHero} fill={c.onHero} size={32} style={{ marginLeft: 4 }} />}</View>
        </Tap>
        {round('১০ সেকেন্ড সামনে', () => seek(position + 10), <RotateCw color={c.ink2} size={20} strokeWidth={1.75} />, '১০')}
        {round('পরের বয়ান', onNext, <SkipForward color={c.primaryText} fill={c.primaryText} size={22} />)}
      </View>
    </View>
  );
}
