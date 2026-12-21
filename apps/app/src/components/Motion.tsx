import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, View,
  type PressableProps, type PressableStateCallbackType, type StyleProp, type ViewStyle,
} from 'react-native';
import { motion } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Motion primitives. Rules (docs/design-system.md → Motion):
 * - Only opacity and transform move. Web uses CSS animations/transitions (no JS per frame);
 *   phones use Animated with the native driver (runs on the UI thread).
 * - Every animation runs once and stays under 300ms. Reduced motion keeps the fade and drops all movement.
 * - Things used all day (tab switches, counting zikr) do not animate; they only answer the press.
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
type Variant = 'rise' | 'fade' | 'drawX';

const keyframes: Record<Variant, object> = {
  rise: { '0%': { opacity: 0, transform: [{ translateY: motion.rise }] }, '100%': { opacity: 1, transform: [{ translateY: 0 }] } },
  fade: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
  drawX: { '0%': { transform: [{ scaleX: 0 }] }, '100%': { transform: [{ scaleX: 1 }] } },
};

const breathe = { '0%': { opacity: 0.55 }, '50%': { opacity: 1 }, '100%': { opacity: 0.55 } };

/** react-native-web only compiles keyframes declared through StyleSheet.create (inline ones are dropped). */
const kf = StyleSheet.create({
  rise: { animationKeyframes: [keyframes.rise] },
  fade: { animationKeyframes: [keyframes.fade] },
  drawX: { animationKeyframes: [keyframes.drawX] },
  breathe: { animationKeyframes: [breathe] },
} as unknown as Record<Variant | 'breathe', ViewStyle>);

function nativeStyle(v: Variant, p: Animated.Value) {
  switch (v) {
    case 'rise': return { opacity: p, transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [motion.rise, 0] }) }] };
    case 'fade': return { opacity: p };
    case 'drawX': return { transform: [{ scaleX: p }] };
  }
}

type EnterProps = {
  children?: ReactNode; style?: StyleProp<ViewStyle>;
  /** Position in a list; adds a short stagger (capped). */
  index?: number; delay?: number; variant?: Variant; duration?: number;
};

// After the first screen has arrived, moving between pages must be instant: no re-entrance, no blank frame.
const calm = (v: Variant): Variant | null => (!reduced ? v : v === 'drawX' ? null : 'fade');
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
  // Captured once: re-renders never restart the animation; a reduced-motion user gets the fade only.
  const [kind] = useState(() => calm(variant));
  const [anim] = useState(() => (!kind ? null : [kf[kind], {
    animationDuration: `${dur}ms`, animationDelay: `${ms}ms`, animationTimingFunction: motion.easeCss, animationFillMode: 'both',
  } as ViewStyle]));
  return <View style={[style, anim]}>{children}</View>;
}

function EnterNative({ children, style, ms, dur, variant }: { children?: ReactNode; style?: StyleProp<ViewStyle>; ms: number; dur: number; variant: Variant }) {
  const [kind] = useState(() => calm(variant));
  const [p] = useState(() => new Animated.Value(kind ? 0 : 1));
  useEffect(() => {
    if (!kind) return;
    const a = Animated.timing(p, { toValue: 1, duration: dur, delay: ms, easing: ease, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [p, dur, ms, kind]);
  return <Animated.View style={[style, nativeStyle(kind ?? 'fade', p)]}>{children}</Animated.View>;
}

// ---- Tap: Pressable that gently sinks when pressed ----
type TapProps = PressableProps & { scaleTo?: number };
const resolve = (style: PressableProps['style'], state: PressableStateCallbackType) => (typeof style === 'function' ? style(state) : style);

/** Drop-in replacement for Pressable with press feedback (scale). Function styles still work. */
export const Tap = web ? TapWeb : TapNative;

/** Hover shade is for a real mouse only: react-native-web never reports `hovered` for touch, so nothing sticks after a tap. */
function TapWeb({ style, scaleTo = motion.pressScale, ...rest }: TapProps) {
  const { isDark } = useTheme();
  const shade = isDark ? 'brightness(1.16)' : 'brightness(0.965)';
  return (
    <Pressable
      {...rest}
      style={state => [
        resolve(style, state),
        {
          transitionProperty: 'transform, filter', transitionDuration: `${motion.fast}ms`, transitionTimingFunction: motion.easeCss,
          filter: !rest.disabled && (state.pressed || (state as { hovered?: boolean }).hovered) ? shade : 'none',
          transform: [{ scale: state.pressed && !reduced ? scaleTo : 1 }],
        } as unknown as ViewStyle,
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
    Animated.timing(scale, { toValue: v, duration: motion.fast, easing: ease, useNativeDriver: true }).start();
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

// ---- Turn: a chevron that points the other way while its section is open ----
export function Turn({ open, children }: { open: boolean; children: ReactNode }) {
  return web ? <TurnWeb open={open}>{children}</TurnWeb> : <TurnNative open={open}>{children}</TurnNative>;
}

function TurnWeb({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <View style={{
      transform: [{ rotate: open ? '180deg' : '0deg' }],
      transitionProperty: 'transform', transitionDuration: reduced ? '0ms' : `${motion.base}ms`, transitionTimingFunction: motion.easeCss,
    } as ViewStyle}>{children}</View>
  );
}

function TurnNative({ open, children }: { open: boolean; children: ReactNode }) {
  const [p] = useState(() => new Animated.Value(open ? 1 : 0));
  useEffect(() => {
    if (reduced) { p.setValue(open ? 1 : 0); return; }
    Animated.timing(p, { toValue: open ? 1 : 0, duration: motion.base, easing: ease, useNativeDriver: true }).start();
  }, [open, p]);
  return <Animated.View style={{ transform: [{ rotate: p.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}>{children}</Animated.View>;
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
