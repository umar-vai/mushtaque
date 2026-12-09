import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, View,
  type PressableProps, type PressableStateCallbackType, type StyleProp, type ViewStyle,
} from 'react-native';
import { motion } from '@drmushtaque/ui';

/**
 * Motion primitives. Rules (docs/design-system.md → Motion):
 * - Only opacity and transform move. Web uses CSS animations/transitions (no JS per frame);
 *   phones use Animated with the native driver (runs on the UI thread).
 * - Every animation runs once, short, and is skipped when the user asked for reduced motion.
 * - Long lists: only the first `motion.maxStagger` items are staggered, the rest arrive with them.
 */

const web = Platform.OS === 'web';
const ease = Easing.bezier(...motion.ease);

// ---- reduced motion (shared, read synchronously so nothing flashes) ----
let reduced = web && typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const subs = new Set<(v: boolean) => void>();
const setReduced = (v: boolean) => { reduced = v; subs.forEach(f => f(v)); };
if (web) {
  if (typeof matchMedia === 'function') matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', e => setReduced(e.matches));
} else {
  AccessibilityInfo.isReduceMotionEnabled().then(setReduced).catch(() => {});
  AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
}

export function useReducedMotion() {
  const [v, set] = useState(reduced);
  useEffect(() => { subs.add(set); set(reduced); return () => { subs.delete(set); }; }, []);
  return v;
}

// ---- Enter: rise + fade in once on mount ----
type Variant = 'rise' | 'fade' | 'drawX' | 'scale';

const keyframes: Record<Variant, object> = {
  rise: { '0%': { opacity: 0, transform: [{ translateY: motion.rise }] }, '100%': { opacity: 1, transform: [{ translateY: 0 }] } },
  fade: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
  drawX: { '0%': { transform: [{ scaleX: 0 }] }, '100%': { transform: [{ scaleX: 1 }] } },
  scale: { '0%': { opacity: 0, transform: [{ scale: 0.92 }] }, '100%': { opacity: 1, transform: [{ scale: 1 }] } },
};

const popFrames = { '0%': { transform: [{ scale: 1 }] }, '35%': { transform: [{ scale: 1.1 }] }, '100%': { transform: [{ scale: 1 }] } };
const breathe = { '0%': { opacity: 0.55 }, '50%': { opacity: 1 }, '100%': { opacity: 0.55 } };

/** react-native-web only compiles keyframes declared through StyleSheet.create (inline ones are dropped). */
const kf = StyleSheet.create({
  rise: { animationKeyframes: [keyframes.rise] },
  fade: { animationKeyframes: [keyframes.fade] },
  drawX: { animationKeyframes: [keyframes.drawX] },
  scale: { animationKeyframes: [keyframes.scale] },
  pop: { animationKeyframes: [popFrames] },
  breathe: { animationKeyframes: [breathe] },
} as unknown as Record<Variant | 'pop' | 'breathe', ViewStyle>);

function nativeStyle(v: Variant, p: Animated.Value) {
  switch (v) {
    case 'rise': return { opacity: p, transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [motion.rise, 0] }) }] };
    case 'fade': return { opacity: p };
    case 'drawX': return { transform: [{ scaleX: p }] };
    case 'scale': return { opacity: p, transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] };
  }
}

type EnterProps = {
  children?: ReactNode; style?: StyleProp<ViewStyle>;
  /** Position in a list; adds a short stagger (capped). */
  index?: number; delay?: number; variant?: Variant; duration?: number;
};

// After the first screen has arrived, moving between pages must be instant: no re-entrance, no blank frame.
let settled = false;
let settling: ReturnType<typeof setTimeout> | undefined;

export function Enter({ children, style, index = 0, delay = 0, variant = 'rise', duration }: EnterProps) {
  const [still] = useState(() => settled);
  useEffect(() => { settling ??= setTimeout(() => { settled = true; }, 1200); }, []);
  if (still) return <View style={style}>{children}</View>;
  const ms = delay + Math.min(index, motion.maxStagger) * motion.stagger;
  const dur = duration ?? (variant === 'drawX' ? motion.slow : motion.base);
  return web
    ? <EnterWeb style={style} ms={ms} dur={dur} variant={variant}>{children}</EnterWeb>
    : <EnterNative style={style} ms={ms} dur={dur} variant={variant}>{children}</EnterNative>;
}

function EnterWeb({ children, style, ms, dur, variant }: { children?: ReactNode; style?: StyleProp<ViewStyle>; ms: number; dur: number; variant: Variant }) {
  // Captured once: re-renders never restart the animation; a reduced-motion user gets none.
  const [anim] = useState(() => (reduced ? null : [kf[variant], {
    animationDuration: `${dur}ms`, animationDelay: `${ms}ms`, animationTimingFunction: motion.easeCss, animationFillMode: 'both',
  } as ViewStyle]));
  return <View style={[style, anim]}>{children}</View>;
}

function EnterNative({ children, style, ms, dur, variant }: { children?: ReactNode; style?: StyleProp<ViewStyle>; ms: number; dur: number; variant: Variant }) {
  const [p] = useState(() => new Animated.Value(reduced ? 1 : 0));
  useEffect(() => {
    if (reduced) return;
    const a = Animated.timing(p, { toValue: 1, duration: dur, delay: ms, easing: ease, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [p, dur, ms]);
  return <Animated.View style={[style, nativeStyle(variant, p)]}>{children}</Animated.View>;
}

// ---- Tap: Pressable that gently sinks when pressed ----
type TapProps = PressableProps & { scaleTo?: number };
const resolve = (style: PressableProps['style'], state: PressableStateCallbackType) => (typeof style === 'function' ? style(state) : style);

/** Drop-in replacement for Pressable with press feedback (scale). Function styles still work. */
export const Tap = web ? TapWeb : TapNative;

function TapWeb({ style, scaleTo = motion.pressScale, ...rest }: TapProps) {
  return (
    <Pressable
      {...rest}
      style={state => [
        resolve(style, state),
        {
          transitionProperty: 'transform, background-color, opacity', transitionDuration: `${motion.fast}ms`, transitionTimingFunction: motion.easeCss,
          transform: [{ scale: state.pressed && !reduced ? scaleTo : 1 }],
        } as ViewStyle,
      ]}
    />
  );
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function TapNative({ style, scaleTo = motion.pressScale, onPressIn, onPressOut, ...rest }: TapProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const [pressed, setPressed] = useState(false);
  const to = (v: number) => {
    if (reduced) return;
    Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 40, bounciness: v === 1 ? 8 : 0 }).start();
  };
  return (
    <AnimatedPressable
      {...rest}
      onPressIn={e => { setPressed(true); to(scaleTo); onPressIn?.(e); }}
      onPressOut={e => { setPressed(false); to(1); onPressOut?.(e); }}
      style={[resolve(style, { pressed, hovered: false } as PressableStateCallbackType), { transform: [{ scale }] }]}
    />
  );
}

// ---- Pop: a small bounce whenever `trigger` changes (counters) ----
export function Pop({ trigger, children, style }: { trigger: unknown; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return web ? <PopWeb trigger={trigger} style={style}>{children}</PopWeb> : <PopNative trigger={trigger} style={style}>{children}</PopNative>;
}

function PopWeb({ trigger, children, style }: { trigger: unknown; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const first = useRef(true);
  const [n, setN] = useState(0);
  useEffect(() => { if (first.current) { first.current = false; return; } if (!reduced) setN(x => x + 1); }, [trigger]);
  // Changing the key restarts the CSS animation; the first render has no animation.
  const anim = n ? [kf.pop, { animationDuration: '260ms', animationTimingFunction: motion.easeCss } as ViewStyle] : null;
  return <View key={n} style={[style, anim]}>{children}</View>;
}

function PopNative({ trigger, children, style }: { trigger: unknown; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const s = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (reduced) return;
    s.setValue(1.1);
    Animated.spring(s, { toValue: 1, useNativeDriver: true, speed: 18, bounciness: 10 }).start();
  }, [trigger, s]);
  return <Animated.View style={[style, { transform: [{ scale: s }] }]}>{children}</Animated.View>;
}

// ---- Toggle: smooth on/off for selection marks (tab pill, active row bar) ----
type ToggleProps = { on: boolean; children?: ReactNode; style?: StyleProp<ViewStyle>; axis?: 'x' | 'y' };

export function Toggle(props: ToggleProps) {
  return web ? <ToggleWeb {...props} /> : <ToggleNative {...props} />;
}

function ToggleWeb({ on, children, style, axis = 'x' }: ToggleProps) {
  const k = axis === 'x' ? 'scaleX' : 'scaleY';
  return (
    <View style={[style, {
      opacity: on ? 1 : 0, transform: [{ [k]: on ? 1 : 0.6 }],
      transitionProperty: 'opacity, transform', transitionDuration: reduced ? '0ms' : `${motion.base}ms`, transitionTimingFunction: motion.easeCss,
    } as ViewStyle]}>{children}</View>
  );
}

function ToggleNative({ on, children, style, axis = 'x' }: ToggleProps) {
  const [p] = useState(() => new Animated.Value(on ? 1 : 0));
  useEffect(() => {
    if (reduced) { p.setValue(on ? 1 : 0); return; }
    Animated.spring(p, { toValue: on ? 1 : 0, useNativeDriver: true, speed: 16, bounciness: 6 }).start();
  }, [on, p]);
  return (
    <Animated.View style={[style, { opacity: p, transform: [{ [axis === 'x' ? 'scaleX' : 'scaleY']: p.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) } as never] }]}>
      {children}
    </Animated.View>
  );
}

// ---- Placeholder: calm paper-coloured block while content loads ----
export function Placeholder({ style }: { style?: StyleProp<ViewStyle> }) {
  return web ? <PlaceholderWeb style={style} /> : <PlaceholderNative style={style} />;
}

function PlaceholderWeb({ style }: { style?: StyleProp<ViewStyle> }) {
  const anim = reduced ? null : [kf.breathe, { animationDuration: '1600ms', animationIterationCount: 'infinite', animationTimingFunction: 'ease-in-out' } as ViewStyle];
  return <View aria-hidden style={[style, anim]} />;
}

function PlaceholderNative({ style }: { style?: StyleProp<ViewStyle> }) {
  const [p] = useState(() => new Animated.Value(0.55));
  useEffect(() => {
    if (reduced) { p.setValue(1); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(p, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(p, { toValue: 0.55, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [p]);
  return <Animated.View aria-hidden style={[style, { opacity: p }]} />;
}
