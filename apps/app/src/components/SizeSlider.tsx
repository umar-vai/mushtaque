import { useRef, type ComponentRef } from 'react';
import { PanResponder, View, type LayoutChangeEvent } from 'react-native';
import { textScale } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';

/** Phones: a large drag-or-tap slider (web uses the browser's own range input, see SizeSlider.web). */
export function SizeSlider() {
  const { c, scale, setScale } = useTheme();
  const box = useRef<ComponentRef<typeof View>>(null);
  const live = useRef({ width: 1, left: 0, setScale });
  live.current.setScale = setScale;
  const move = (pageX: number) => {
    const { width, left, setScale: set } = live.current;
    const raw = textScale.min + Math.min(1, Math.max(0, (pageX - left) / width)) * (textScale.max - textScale.min);
    set(Math.round(raw / textScale.step) * textScale.step);
  };
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: e => {
      const x = e.nativeEvent.pageX;
      box.current?.measureInWindow(left => { live.current.left = left; move(x); });
    },
    onPanResponderMove: e => move(e.nativeEvent.pageX),
  })).current;
  const pct = ((scale - textScale.min) / (textScale.max - textScale.min)) * 100;
  return (
    <View
      ref={box}
      {...pan.panHandlers}
      onLayout={(e: LayoutChangeEvent) => { live.current.width = e.nativeEvent.layout.width || 1; }}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="ফন্ট সাইজ"
      accessibilityValue={{ min: Math.round(textScale.min * 100), max: Math.round(textScale.max * 100), now: Math.round(scale * 100) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={e => setScale(scale + (e.nativeEvent.actionName === 'increment' ? textScale.step : -textScale.step))}
      style={{ height: 52, justifyContent: 'center' }}
    >
      <View pointerEvents="none" style={{ height: 6, borderRadius: 3, backgroundColor: c.surface2 }}>
        <View style={{ width: `${pct}%`, height: 6, borderRadius: 3, backgroundColor: c.primary }} />
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: `${pct}%`, marginLeft: -15, width: 30, height: 30, borderRadius: 15, backgroundColor: c.primary, borderWidth: 4, borderColor: c.surface }} />
    </View>
  );
}
