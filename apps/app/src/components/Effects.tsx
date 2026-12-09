import { useEffect, useMemo, useState } from 'react';
import { Animated, AppState, Easing, StyleSheet, View, useWindowDimensions, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { EFFECT_COUNT, effectColor, type EffectId } from '@/lib/effects';
import { useTheme } from '@/theme/ThemeProvider';
import { useReducedMotion } from './Motion';

/**
 * Phones: each particle is one native-driver loop (runs on the UI thread, no JavaScript per frame).
 * Touches pass through, and the blend mode keeps it looking like it is behind the text.
 */
export function Effects() {
  const { c, effect, isDark, mono } = useTheme();
  const reduced = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const [active, setActive] = useState(true);
  useEffect(() => { const s = AppState.addEventListener('change', v => setActive(v === 'active')); return () => s.remove(); }, []);
  if (effect === 'none' || reduced || !active) return null;
  const color = mono ? c.ink : effectColor(effect, isDark);
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, { overflow: 'hidden', mixBlendMode: isDark ? 'screen' : 'multiply' } as ViewStyle]}>
      {Array.from({ length: EFFECT_COUNT[effect] }, (_, i) => <Particle key={`${effect}-${i}`} effect={effect} color={color} width={width} height={height} />)}
    </View>
  );
}

const STEPS = [0, 0.25, 0.5, 0.75, 1];

function useLoop(duration: number) {
  const [value] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(value, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [value, duration]);
  return value;
}

function Particle({ effect, color, width, height }: { effect: EffectId; color: string; width: number; height: number }) {
  const seed = useMemo(() => ({
    x: Math.random(), y: Math.random(), s: 0.6 + Math.random() * 0.8, t: Math.random(),
    wander: STEPS.map(() => (Math.random() - 0.5) * 90),
  }), []);
  const slow = useLoop((effect === 'fireflies' || effect === 'stars' ? 14000 : effect === 'leaves' ? 22000 : 20000) / seed.s);
  const quick = useLoop((effect === 'birds' ? 520 : effect === 'leaves' ? 3200 : 3600) / seed.s);
  // The same path with its end joined to its start.
  const drift = (from: number, k = 1) => slow.interpolate({ inputRange: STEPS, outputRange: STEPS.map((_, i) => from + seed.wander[i % 4] * k) });

  const x = seed.x * width, y = seed.y * height;
  let translateX: Animated.AnimatedInterpolation<number> = drift(x);
  let translateY: Animated.AnimatedInterpolation<number> = drift(y, 0.7);
  let opacity: Animated.AnimatedInterpolation<number> | number = quick.interpolate({ inputRange: [0, seed.t * 0.6 + 0.2, 1], outputRange: [0.1, 0.85, 0.1] });
  if (effect === 'birds') {
    translateX = slow.interpolate({ inputRange: [0, 1], outputRange: [-40 - x, width + 40 + (width - x)] });
    opacity = 0.45;
  } else if (effect === 'leaves') {
    translateY = slow.interpolate({ inputRange: [0, 1], outputRange: [-40 - y, height + 40 + (height - y)] });
    opacity = 0.35;
  }
  const size = 10 * seed.s;
  const flap = quick.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, -0.5, 1] });
  const spin = quick.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['-40deg', '50deg', '-40deg'] });

  return (
    <Animated.View style={{ position: 'absolute', opacity, transform: [{ translateX }, { translateY }] }}>
      {effect === 'fireflies' ? (
        <View style={{ width: size * 2, height: size * 2, borderRadius: size, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ position: 'absolute', width: size * 2, height: size * 2, borderRadius: size, backgroundColor: color, opacity: 0.2 }} />
          <View style={{ width: size * 0.55, height: size * 0.55, borderRadius: size, backgroundColor: color }} />
        </View>
      ) : effect === 'stars' ? (
        <View style={{ width: size * 0.5, height: size * 0.5, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
      ) : effect === 'leaves' ? (
        <Animated.View style={{ width: size * 1.6, height: size * 0.9, backgroundColor: color, borderTopLeftRadius: size, borderBottomRightRadius: size, transform: [{ rotate: spin }] }} />
      ) : (
        <Animated.View style={{ transform: [{ scaleY: flap }] }}>
          <Svg width={size * 2.2} height={size} viewBox="0 0 22 10">
            <Path d="M1 2Q7 1 11 7Q15 1 21 2" stroke={color} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          </Svg>
        </Animated.View>
      )}
    </Animated.View>
  );
}
