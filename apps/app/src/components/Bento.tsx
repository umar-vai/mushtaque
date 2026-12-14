import { useId, type ReactNode } from 'react';
import { View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { Href } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import { bento, cardShadow, desktopBreakpoint, minTapTarget, radius } from '@drmushtaque/ui';
import { Menu, Search } from '@/components/icons';
import { useTheme } from '@/theme/ThemeProvider';
import { BrandMark } from './BrandMark';
import { PressLink } from './PressLink';
import { T } from './T';

/**
 * "Islamic Bento" building blocks (design-system.md): a faint eight-point-star lattice for card corners,
 * a mosque silhouette for the deep green cards, the compact global header, page title cards and the
 * bento navigation card. Decoration is aria-hidden, never takes touches and stays under 20% opacity.
 */

type AtmosphereVariant = 'page' | 'surface' | 'sage' | 'cream' | 'hero';

/**
 * Layered paper/green atmosphere. SVG gradients keep the effect cross-platform without
 * adding a dependency; all colours come from the active theme, including monochrome themes.
 */
export function Atmosphere({ variant = 'sage', opacity = 1 }: {
  variant?: AtmosphereVariant; opacity?: number;
}) {
  const { c } = useTheme();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const baseId = uid + '-base';
  const glowId = uid + '-glow';
  const washId = uid + '-wash';
  const hero = variant === 'hero';
  const cream = variant === 'cream';
  const page = variant === 'page';
  const surface = variant === 'surface';
  const first = hero ? c.hero : cream ? c.surface : page ? c.bg : c.surface;
  const middle = hero ? c.primary2 : cream ? c.cream : page ? c.surface : surface ? c.surface2 : c.sageSoft;
  const last = hero ? c.heroDeep : cream ? c.cream : page ? c.sageSoft : surface ? c.surface2 : c.sage;
  return (
    <View pointerEvents="none" aria-hidden style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity }}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={baseId} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={first} />
            <Stop offset="54%" stopColor={middle} />
            <Stop offset="100%" stopColor={last} />
          </LinearGradient>
          <RadialGradient id={glowId} cx="0%" cy="0%" r="100%">
            <Stop offset="0%" stopColor={hero ? c.onHero : c.surface} stopOpacity={hero ? 0.16 : page ? 0.58 : 0.82} />
            <Stop offset="58%" stopColor={hero ? c.onHero : c.surface} stopOpacity={hero ? 0.055 : 0.16} />
            <Stop offset="100%" stopColor={hero ? c.onHero : c.surface} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id={washId} cx="100%" cy="100%" r="82%">
            <Stop offset="0%" stopColor={hero ? c.heroDeep : c.primarySoft} stopOpacity={hero ? 0.3 : page ? 0.17 : 0.36} />
            <Stop offset="100%" stopColor={hero ? c.heroDeep : c.primarySoft} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={'url(#' + baseId + ')'} />
        <Rect width="100%" height="100%" fill={'url(#' + glowId + ')'} />
        <Rect width="100%" height="100%" fill={'url(#' + washId + ')'} />
      </Svg>
    </View>
  );
}

function starPath(cx: number, cy: number, outer = 7, inner = 3.1) {
  const points = Array.from({ length: 16 }, (_, i) => {
    const angle = -Math.PI / 2 + i * Math.PI / 8;
    const r = i % 2 === 0 ? outer : inner;
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  });
  return points.map((p, i) => (i === 0 ? 'M ' : 'L ') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ') + ' Z';
}

/** Faint eight-point-star girih lattice with a soft falloff from its anchored corner. */
export function Pattern({ size = 144, corner = 'tr', color, opacity = 0.16 }: {
  size?: number; corner?: 'tr' | 'tl' | 'br' | 'bl'; color?: string; opacity?: number;
}) {
  const { c } = useTheme();
  const step = 24;
  const stars: { x: number; y: number; o: number }[] = [];
  for (let x = step / 2; x < size; x += step) {
    for (let y = step / 2; y < size; y += step) {
      const d = Math.hypot(size - x, y) / size;
      if (d < 1.05) stars.push({ x, y, o: Math.pow(1 - d / 1.05, 1.15) });
    }
  }
  const flip = {
    tr: '',
    tl: 'translate(' + size + ' 0) scale(-1 1)',
    br: 'translate(0 ' + size + ') scale(1 -1)',
    bl: 'translate(' + size + ' ' + size + ') scale(-1 -1)',
  }[corner];
  const pos: ViewStyle = { position: 'absolute', [corner[0] === 't' ? 'top' : 'bottom']: 0, [corner[1] === 'r' ? 'right' : 'left']: 0 };
  const stroke = color ?? c.pattern;
  return (
    <View pointerEvents="none" aria-hidden style={[pos, { width: size, height: size, opacity }]}>
      <Svg width={size} height={size} viewBox={'0 0 ' + size + ' ' + size}>
        <G transform={flip} fill="none" stroke={stroke} strokeWidth={0.85}>
          {stars.map(s => (
            <G key={s.x + '-' + s.y} opacity={s.o}>
              <Path d={starPath(s.x, s.y, 7.2, 3.2)} />
              <Path d={'M ' + (s.x - 10) + ' ' + s.y + ' L ' + s.x + ' ' + (s.y - 10) + ' L ' + (s.x + 10) + ' ' + s.y + ' L ' + s.x + ' ' + (s.y + 10) + ' Z'} opacity={0.38} />
              <Circle cx={s.x} cy={s.y} r={1.15} fill={stroke} stroke="none" />
            </G>
          ))}
        </G>
      </Svg>
    </View>
  );
}

/** Fine mosque silhouette: central dome, flanking arches and slim minarets. */
export function Domes({ color, height = 56, style }: { color: string; height?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View pointerEvents="none" aria-hidden style={[{ position: 'absolute', right: 8, bottom: 0, opacity: 0.22 }, style]}>
      <Svg width={height * 2.35} height={height} viewBox="0 0 132 56">
        <G fill="none" stroke={color} strokeWidth={1.15} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M4 56V38q0-9 12-17 12 8 12 17v18" />
          <Path d="M36 56V31q0-13 20-24 20 11 20 24v25" />
          <Path d="M56 7V1M53 4h6" />
          <Path d="M46 56V42q0-9 10-16 10 7 10 16v14" opacity={0.62} />
          <Path d="M84 56V38q0-9 12-17 12 8 12 17v18" />
          <Path d="M0 56H132" />
          <Path d="M8 23V12h4v11M6 12l4-5 4 5" />
          <Path d="M120 23V12h4v11M118 12l4-5 4 5" />
          <Path d="M51 56V45q0-5 5-9 5 4 5 9v11" opacity={0.5} />
        </G>
      </Svg>
    </View>
  );
}

/** Compact header on the main screens: the site's mark and name, search, and the menu (all pages). */
export function GlobalHeader() {
  const { c, fs } = useTheme();
  const { width } = useWindowDimensions();
  if (width >= desktopBreakpoint) return null; // desktop has the top navigation instead
  const btn = { width: minTapTarget, height: minTapTarget, alignItems: 'center' as const, justifyContent: 'center' as const, borderRadius: radius.md };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 16, paddingRight: 8, paddingVertical: 8, minHeight: 64, backgroundColor: c.bg, overflow: 'hidden' }}>
      <Atmosphere variant="page" opacity={0.58} />
      <Pattern size={88} corner="tl" opacity={0.13} />
      <Pattern size={88} corner="tr" opacity={0.13} />
      <PressLink href="/" accessibilityLabel="প্রচ্ছদ" scaleTo={0.98} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minHeight: minTapTarget }}>
        <BrandMark size={40} />
        <T v="appTitle" numberOfLines={1} style={{ flexShrink: 1, color: c.ink }}>ড. মুশতাক আহমদ</T>
      </PressLink>
      <PressLink href="/search" accessibilityLabel="সার্চ করুন" style={btn}>
        <Search color={c.primaryText} size={fs(1.4)} strokeWidth={1.9} />
      </PressLink>
      <PressLink href="/more" accessibilityLabel="মেনু: সব পাতা" style={btn}>
        <Menu color={c.primaryText} size={fs(1.5)} strokeWidth={1.9} />
      </PressLink>
    </View>
  );
}

/** Title card at the top of a section page: icon, title, a short gold rule and one line of description. */
export function PageHero({ title, subtitle, Icon, right }: { title: string; subtitle?: string; Icon: LucideIcon; right?: ReactNode }) {
  const { c, fs } = useTheme();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, paddingRight: 20, marginTop: 4, marginBottom: 12, borderRadius: radius.xl, backgroundColor: c.sage, borderWidth: 1, borderColor: c.line, overflow: 'hidden' }, cardShadow]}>
      <Atmosphere variant="sage" />
      <Pattern size={148} corner="tr" opacity={0.17} />
      <Icon color={c.primaryText} size={fs(2)} strokeWidth={1.75} />
      <View style={{ flex: 1, gap: 4 }}>
        <T v="appTitle" accessibilityRole="header" style={{ fontSize: fs(1.45), lineHeight: fs(1.85) }}>{title}</T>
        <View aria-hidden style={{ flexDirection: 'row', alignItems: 'center', width: '70%', maxWidth: 260 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: c.gold, opacity: 0.78 }} />
          <View style={{ width: 6, height: 6, transform: [{ rotate: '45deg' }], backgroundColor: c.gold, marginHorizontal: 4 }} />
          <View style={{ flex: 1, height: 1, backgroundColor: c.primaryText, opacity: 0.45 }} />
        </View>
        {subtitle ? <T v="meta" tone="ink2">{subtitle}</T> : null}
      </View>
      {right}
    </View>
  );
}

export type BentoTone = 'hero' | 'sage' | 'ivory' | 'cream' | 'green';

/** Card colours per tone. `hero`/`green` are the deep green cards; `cream` is the muted gold (books). */
export function useTone(tone: BentoTone) {
  const { c } = useTheme();
  switch (tone) {
    case 'hero':
    case 'green': return { bg: c.hero, fg: c.onHero, icon: c.onHero, chipBg: 'rgba(255,255,255,0.16)', border: c.heroDeep };
    case 'cream': return { bg: c.cream, fg: c.ink, icon: c.primaryText, chipBg: c.sage, border: c.line };
    case 'sage': return { bg: c.sage, fg: c.ink, icon: c.primaryText, chipBg: c.primarySoft, border: c.line };
    default: return { bg: c.sageSoft, fg: c.ink, icon: c.primaryText, chipBg: c.primarySoft, border: c.line };
  }
}

/** Small rounded label under a card title, between two tiny diamonds (as in the reference). */
export function Pill({ label, bg, fg, plain }: { label: string; bg: string; fg: string; plain?: boolean }) {
  const { fs } = useTheme();
  const dot = <View aria-hidden style={{ width: 5, height: 5, transform: [{ rotate: '45deg' }], backgroundColor: fg, opacity: 0.6 }} />;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 1 }}>
      {plain ? null : dot}
      <View style={{ backgroundColor: bg, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 1, flexShrink: 1 }}>
        <T v="label" style={{ color: fg, fontSize: fs(0.8) }}>{label}</T>
      </View>
      {plain ? null : dot}
    </View>
  );
}

/**
 * One navigation card of the home dashboard. The whole card is the link.
 * layout `stack`: big icon above the label (the tall বয়ান card, the three small cards);
 * `row`: icon left of the label (everything else).
 */
export function BentoCard({ href, label, sub, Icon, tone = 'ivory', layout = 'row', style, minHeight = 84, a11y }: {
  href: Href; label: string; sub?: string; Icon: LucideIcon; tone?: BentoTone; layout?: 'row' | 'stack';
  style?: StyleProp<ViewStyle>; minHeight?: number; a11y?: string;
}) {
  const { c, fs } = useTheme();
  const t = useTone(tone);
  const dark = tone === 'hero' || tone === 'green';
  const big = layout === 'stack' && minHeight >= 150;
  return (
    <PressLink href={href} accessibilityLabel={a11y ?? (sub ? `${label}, ${sub}` : label)} scaleTo={0.97}
      style={[{
        flex: 1, minHeight, borderRadius: radius.lg, backgroundColor: t.bg, borderWidth: 1, borderColor: t.border, overflow: 'hidden',
        padding: layout === 'stack' ? 12 : 14, gap: layout === 'stack' ? 6 : 12,
        flexDirection: layout === 'stack' ? 'column' : 'row', alignItems: 'center', justifyContent: 'center',
      }, cardShadow, style]}>
      <Atmosphere variant={dark ? 'hero' : tone === 'cream' ? 'cream' : 'sage'} />
      {dark ? <Domes color={c.onHero} height={big ? 64 : 44} /> : null}
      <Pattern size={big ? 116 : 82} corner="br" opacity={dark ? 0.09 : tone === 'cream' ? 0.18 : 0.11} />
      <Icon color={t.icon} size={fs(big ? 3.2 : layout === 'stack' ? 1.7 : 1.9)} strokeWidth={1.75} fill={big ? t.icon : 'none'} />
      <View style={{ flexShrink: 1, alignItems: layout === 'stack' ? 'center' : 'flex-start', gap: 4 }}>
        <T v={big ? 'display' : 'cardTitle'} numberOfLines={2}
          style={{ color: t.fg, textAlign: layout === 'stack' ? 'center' : 'left', fontSize: fs(big ? 1.9 : layout === 'stack' ? 1 : 1.12), lineHeight: fs(big ? 2.4 : 1.5) }}>
          {label}
        </T>
        {sub ? <Pill label={sub} bg={t.chipBg} fg={dark ? c.onHero : c.primaryText} plain={layout === 'row'} /> : null}
      </View>
    </PressLink>
  );
}

/** Horizontal row of bento cards with the standard gap. */
export function BentoRow({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', gap: bento.gap }, style]}>{children}</View>;
}

/** Vertical stack inside a row (e.g. ভিডিও over অডিও beside the tall বয়ান card). */
export function BentoStack({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flex: 1, gap: bento.gap }, style]}>{children}</View>;
}
