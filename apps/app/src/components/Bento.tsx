import type { ReactNode } from 'react';
import { View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { G, Path, Rect } from 'react-native-svg';
import type { Href } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import { cardShadow, desktopBreakpoint, minTapTarget, radius } from '@drmushtaque/ui';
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

/** Eight-point-star lattice that fades out in a quarter circle from one corner. */
export function Pattern({ size = 120, corner = 'tr', color, opacity = 0.16 }: {
  size?: number; corner?: 'tr' | 'tl' | 'br' | 'bl'; color?: string; opacity?: number;
}) {
  const { c } = useTheme();
  const step = 20;
  const stars: { x: number; y: number; o: number }[] = [];
  for (let x = step / 2; x < size; x += step) {
    for (let y = step / 2; y < size; y += step) {
      // Distance from the anchored corner (top-right in the drawing's own space).
      const d = Math.hypot(size - x, y) / size;
      if (d < 1) stars.push({ x, y, o: 1 - d * 0.85 });
    }
  }
  const flip = { tr: '', tl: `translate(${size} 0) scale(-1 1)`, br: `translate(0 ${size}) scale(1 -1)`, bl: `translate(${size} ${size}) scale(-1 -1)` }[corner];
  const pos: ViewStyle = { position: 'absolute', [corner[0] === 't' ? 'top' : 'bottom']: 0, [corner[1] === 'r' ? 'right' : 'left']: 0 };
  return (
    <View pointerEvents="none" aria-hidden style={[pos, { width: size, height: size, opacity }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <G transform={flip} fill="none" stroke={color ?? c.pattern} strokeWidth={1}>
          {stars.map(s => (
            <G key={`${s.x}-${s.y}`} opacity={s.o}>
              <Rect x={s.x - 6} y={s.y - 6} width={12} height={12} />
              <Rect x={s.x - 6} y={s.y - 6} width={12} height={12} transform={`rotate(45 ${s.x} ${s.y})`} />
            </G>
          ))}
        </G>
      </Svg>
    </View>
  );
}

/** Dome and arches, drawn in outline at the bottom of the deep green cards. */
export function Domes({ color, height = 56, style }: { color: string; height?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View pointerEvents="none" aria-hidden style={[{ position: 'absolute', right: 8, bottom: 0, opacity: 0.18 }, style]}>
      <Svg width={height * 2} height={height} viewBox="0 0 112 56">
        <G fill="none" stroke={color} strokeWidth={1.4}>
          <Path d="M8 56V40q0-10 14-17 14 7 14 17v16" />
          <Path d="M40 56V30q0-14 16-24 16 10 16 24v26" />
          <Path d="M56 6V0" />
          <Path d="M76 56V40q0-10 14-17 14 7 14 17v16" />
          <Path d="M48 56V38q0-7 8-12 8 5 8 12v18" opacity={0.6} />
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
      <Pattern size={72} corner="tl" opacity={0.12} />
      <Pattern size={72} corner="tr" opacity={0.12} />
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
      <Pattern size={110} corner="tr" opacity={0.2} />
      <Icon color={c.primaryText} size={fs(2)} strokeWidth={1.75} />
      <View style={{ flex: 1, gap: 4 }}>
        <T v="appTitle" accessibilityRole="header" style={{ fontSize: fs(1.45), lineHeight: fs(1.85) }}>{title}</T>
        <View aria-hidden style={{ flexDirection: 'row', alignItems: 'center', width: '70%', maxWidth: 260 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: c.primaryText, opacity: 0.45 }} />
          <View style={{ width: 6, height: 6, transform: [{ rotate: '45deg' }], backgroundColor: c.primaryText, marginHorizontal: 4 }} />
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
      {dark ? <Domes color={c.onHero} height={big ? 52 : 40} /> : null}
      {tone === 'cream' ? <Pattern size={70} corner="br" opacity={0.18} /> : null}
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
  return <View style={[{ flexDirection: 'row', gap: 10 }, style]}>{children}</View>;
}

/** Vertical stack inside a row (e.g. ভিডিও over অডিও beside the tall বয়ান card). */
export function BentoStack({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flex: 1, gap: 10 }, style]}>{children}</View>;
}
