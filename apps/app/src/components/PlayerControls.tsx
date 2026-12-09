import { useState } from 'react';
import { Pressable, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import { Pause, Play, RotateCcw, RotateCw } from '@/components/icons';
import { useTheme } from '@/theme/ThemeProvider';
import { bn, durationBn } from '@/lib/bn';
import { Chip } from './Button';
import { T } from './T';

const SPEEDS = [0.75, 1, 1.25, 1.5];

/** Large player controls shared by video and audio bayans. */
export function PlayerControls({ playing, position, duration, rate, onToggle, onSeek, onRate }: {
  playing: boolean; position: number; duration: number; rate: number;
  onToggle: () => void; onSeek: (seconds: number) => void; onRate: (rate: number) => void;
}) {
  const { c } = useTheme();
  const [width, setWidth] = useState(1);
  const pct = duration ? Math.min(100, (position / duration) * 100) : 0;
  const seek = (s: number) => onSeek(Math.max(0, Math.min(duration || s, s)));
  const skip = (label: string, hint: string, by: number, Icon: typeof RotateCw) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => seek(position + by)} style={{ alignItems: 'center', minWidth: 64, minHeight: 56, justifyContent: 'center' }}>
      <Icon color={c.ink2} size={28} strokeWidth={1.75} />
      <T v="label" tone="ink2">{hint}</T>
    </Pressable>
  );
  return (
    <View>
      <Pressable accessibilityRole="adjustable" accessibilityLabel="প্লে পজিশন" accessibilityValue={{ min: 0, max: Math.round(duration), now: Math.round(position) }}
        onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
        onPress={(e: GestureResponderEvent) => { if (duration) seek((e.nativeEvent.locationX / width) * duration); }}
        style={{ height: 48, justifyContent: 'center' }}>
        <View pointerEvents="none" style={{ height: 6, borderRadius: 3, backgroundColor: c.surface2 }}>
          <View style={{ width: `${pct}%`, height: 6, borderRadius: 3, backgroundColor: c.primary2 }} />
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', left: `${pct}%`, marginLeft: -13, width: 26, height: 26, borderRadius: 13, backgroundColor: c.primary2, borderWidth: 3, borderColor: c.surface }} />
      </Pressable>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: -6 }}>
        <T v="meta" tone="ink2">{durationBn(Math.floor(position)) || '০:০০'}</T>
        <T v="meta" tone="ink2">{durationBn(Math.floor(duration))}</T>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 28, marginVertical: 10 }}>
        {skip('১০ সেকেন্ড পিছনে', '১০ সে. পিছনে', -10, RotateCcw)}
        <Pressable accessibilityRole="button" accessibilityLabel={playing ? 'পজ' : 'প্লে'} onPress={onToggle}
          style={({ pressed }) => ({ width: 72, height: 72, borderRadius: 36, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1 })}>
          {playing ? <Pause color={c.onPrimary} fill={c.onPrimary} size={30} /> : <Play color={c.onPrimary} fill={c.onPrimary} size={30} style={{ marginLeft: 3 }} />}
        </Pressable>
        {skip('১০ সেকেন্ড সামনে', '১০ সে. সামনে', 10, RotateCw)}
      </View>

      <View accessibilityRole="radiogroup" accessibilityLabel="স্পিড" style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <T tone="ink2" style={{ marginRight: 4 }}>স্পিড</T>
        {SPEEDS.map(s => <View key={s} style={{ flex: 1 }}><Chip label={`${bn(s)}×`} selected={rate === s} onPress={() => onRate(s)} /></View>)}
      </View>
    </View>
  );
}
