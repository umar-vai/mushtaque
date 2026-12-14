import { useId, type ReactNode } from 'react';
import { View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Mask, Path, Pattern as SvgPattern, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { Href } from 'expo-router';
import type { LucideIcon, LucideProps } from 'lucide-react-native';
import { cardShadow, desktopBreakpoint, minTapTarget, radius } from '@drmushtaque/ui';
import { Menu, Search } from '@/components/icons';
import { useTheme } from '@/theme/ThemeProvider';
import { BrandMark } from './BrandMark';
import { PressLink } from './PressLink';
import { T } from './T';

/**
 * "Islamic Bento" building blocks (design-system.md): a faint eight-point-star lattice for card corners,
 * a mosque silhouette for the deep green cards, the compact global header, page title cards and the
 * bento navigation card. Decoration is aria-hidden, never takes touches and sits behind the content.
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
  const middle = hero ? c.hero : cream ? c.cream : page || surface ? c.surface : c.sageSoft;
  const last = hero ? c.heroDeep : cream ? c.cream : page ? c.sageSoft : surface ? c.surface2 : c.sage;
  return (
    <View pointerEvents="none" aria-hidden style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity }}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={baseId} x1="0%" y1="0%" x2={hero ? "14%" : "88%"} y2="100%">
            <Stop offset="0%" stopColor={first} />
            <Stop offset="54%" stopColor={middle} />
            <Stop offset="100%" stopColor={last} />
          </LinearGradient>
          <RadialGradient id={glowId} cx="0%" cy="0%" r="100%">
            <Stop offset="0%" stopColor={hero ? c.onHero : c.surface} stopOpacity={hero ? 0.15 : page ? 0.48 : 0.68} />
            <Stop offset="58%" stopColor={hero ? c.onHero : c.surface} stopOpacity={hero ? 0.06 : 0.16} />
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

/** The interlocking square and diamond motif connects through the corners of each tile. */
const lattice = 'M0 8 8 0 16 8 8 16Z M2.5 2.5H13.5V13.5H2.5Z M0 0l2.5 2.5M16 0l-2.5 2.5M0 16l2.5-2.5M16 16l-2.5-2.5';
const scallop = 'M25 0H160V160Q154 136 132 130Q128 105 104 98Q99 74 75 68Q70 43 47 37Q44 12 25 0Z';

function Lattice({ id, stroke }: { id: string; stroke: string }) {
  return (
    <SvgPattern id={id} patternUnits="userSpaceOnUse" width={16} height={16}>
      <Path d={lattice} fill="none" stroke={stroke} strokeWidth={0.9} />
    </SvgPattern>
  );
}

/** Girih corner decoration with a natural fade. Title panels use an architectural scalloped edge. */
export function Pattern({ size = 144, corner = 'tr', color, opacity = 0.12, panel = false }: {
  size?: number; corner?: 'tr' | 'tl' | 'br' | 'bl'; color?: string; opacity?: number; panel?: boolean;
}) {
  const { c } = useTheme();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const pos: ViewStyle = {
    position: 'absolute',
    [corner[0] === 't' ? 'top' : 'bottom']: 0,
    [corner[1] === 'r' ? 'right' : 'left']: 0,
    transform: [{ scaleX: corner[1] === 'l' ? -1 : 1 }, { scaleY: corner[0] === 'b' ? -1 : 1 }],
  };
  return (
    <View pointerEvents="none" aria-hidden style={[pos, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 160 160">
        <Defs>
          <Lattice id={uid + '-girih'} stroke={color ?? c.pattern} />
          <LinearGradient id={uid + '-corner'} x1="100%" y1="0%" x2="8%" y2="98%">
            <Stop offset="0%" stopColor="#fff" />
            <Stop offset="83%" stopColor="#000" />
          </LinearGradient>
          <Mask id={uid + '-fade'}>
            <Rect width={160} height={160} fill={'url(#' + uid + '-corner)'} />
          </Mask>
        </Defs>
        {panel ? <Path d={scallop} fill={c.primarySoft} opacity={0.65} mask={'url(#' + uid + '-fade)'} /> : null}
        <Path d={panel ? scallop : 'M0 0H160V160H0Z'} fill={'url(#' + uid + '-girih)'} opacity={opacity}
          mask={'url(#' + uid + '-fade)'} />
      </Svg>
    </View>
  );
}

const skyline = 'M0 75V61q0-10 17-20 17 10 17 20v14h7V46q0-18 35-36 35 18 35 36v29h7V61q0-10 17-20 17 10 17 20v14Z';

/** Central dome, flanking domes and minarets, with a quiet girih fill inside the silhouette. */
export function Domes({ color, height = 56, style }: { color: string; height?: number; style?: StyleProp<ViewStyle> }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <View pointerEvents="none" aria-hidden style={[{ position: 'absolute', right: 0, bottom: 0, opacity: 0.12 }, style]}>
      <Svg width={height * 2.38} height={height} viewBox="0 0 178 75">
        <Defs><Lattice id={uid + '-dome'} stroke={color} /></Defs>
        <Path d={skyline} fill={color} opacity={0.22} transform="translate(13 0)" />
        <Path d={skyline} fill={'url(#' + uid + '-dome)'} stroke={color} strokeWidth={1.6} transform="translate(13 0)" />
        <Path d="M69 75V54q0-10 20-23 20 13 20 23v21M89 10V3M85 4h8M3 75V38l4-9 4 9v37m155 0V38l4-9 4 9v37"
          fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

export function DiamondRule({ color }: { color: string }) {
  return (
    <View aria-hidden style={{ flexDirection: 'row', alignItems: 'center', width: '72%', maxWidth: 260 }}>
      <View style={{ flex: 1, height: 1, backgroundColor: color, opacity: 0.65 }} />
      <View style={{ width: 5, height: 5, transform: [{ rotate: '45deg' }], backgroundColor: color, marginHorizontal: 4 }} />
      <View style={{ flex: 1, height: 1, backgroundColor: color, opacity: 0.65 }} />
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
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 18, paddingRight: 10, paddingVertical: 7, minHeight: 66, backgroundColor: c.bg, overflow: 'hidden' }}>
      <Atmosphere variant="page" opacity={0.58} />
      <Pattern size={88} corner="tl" opacity={0.13} />
      <Pattern size={88} corner="tr" opacity={0.13} />
      <PressLink href="/" accessibilityLabel="প্রচ্ছদ" scaleTo={0.98} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minHeight: minTapTarget }}>
        <View><BrandMark size={46} /></View>
        <T v="appTitle" style={{ flexShrink: 1, color: c.ink, fontSize: fs(1.22), lineHeight: fs(1.6) }}>ড. মুশতাক আহমদ</T>
      </PressLink>
      <PressLink href="/search" accessibilityLabel="সার্চ করুন" style={btn}>
        <Search color={c.primaryText} size={fs(1.45)} strokeWidth={2.2} />
      </PressLink>
      <PressLink href="/more" accessibilityLabel="মেনু: সব পাতা" style={btn}>
        <Menu color={c.primaryText} size={fs(1.5)} strokeWidth={2.2} />
      </PressLink>
    </View>
  );
}

/** Title card at the top of a section page: icon, title, a short gold rule and one line of description. */
export function PageHero({ title, subtitle, Icon, right }: { title: string; subtitle?: string; Icon: LucideIcon; right?: ReactNode }) {
  const { c, fs, isDark } = useTheme();
  return (
    <View style={[{ paddingHorizontal: 16, paddingVertical: 10, gap: 3, minHeight: 76, marginBottom: 7, borderRadius: radius.xl, backgroundColor: c.sage, borderWidth: 1, borderColor: isDark ? c.line : c.surface, overflow: 'hidden' }, cardShadow]}>
      <Atmosphere variant="sage" />
      <Pattern size={130} corner="tr" opacity={0.34} panel />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View><Icon color={c.primaryText} size={34} strokeWidth={2} /></View>
        <View style={{ flex: 1, gap: 3 }}>
          <T v="appTitle" accessibilityRole="header" style={{ fontSize: fs(1.4), lineHeight: fs(1.65) }}>{title}</T>
          <DiamondRule color={c.primaryText} />
        </View>
        {right}
      </View>
      {subtitle ? <T v="meta" tone="ink2" style={{ marginLeft: 24, marginRight: 8, fontSize: fs(0.87), lineHeight: fs(1.17) }}>{subtitle}</T> : null}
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
  href: Href; label: string; sub?: string; Icon: React.ComponentType<LucideProps>; tone?: BentoTone; layout?: 'row' | 'stack';
  style?: StyleProp<ViewStyle>; minHeight?: number; a11y?: string;
}) {
  const { c, fs, isDark } = useTheme();
  const t = useTone(tone);
  const { width } = useWindowDimensions();
  const compact = width < 450;
  const dark = tone === 'hero' || tone === 'green';
  const big = layout === 'stack' && tone === 'hero';
  return (
    <PressLink href={href} accessibilityLabel={a11y ?? (sub ? `${label}, ${sub}` : label)} scaleTo={0.97}
      style={[{
        flex: 1, minHeight, borderRadius: radius.lg, backgroundColor: t.bg, borderWidth: 1, borderColor: isDark ? t.border : c.surface, overflow: 'hidden', minWidth: 0,
        padding: layout === 'stack' ? 8 : 10, gap: layout === 'stack' ? 3 : compact ? 7 : 10,
        flexDirection: layout === 'stack' ? 'column' : 'row', alignItems: 'center', justifyContent: 'center',
      }, cardShadow, style]}>
      <Atmosphere variant={dark ? 'hero' : tone === 'cream' ? 'cream' : 'sage'} />
      {dark ? <Domes color={c.onHero} height={big ? 64 : 44} /> : null}
      {big ? <Domes color={c.onHero} height={46} style={{ left: 0, right: undefined }} /> : null}
      <View><Icon color={t.icon} size={big ? 46 : layout === 'stack' ? 26 : compact ? 28 : 34} strokeWidth={2} fill={big ? t.icon : 'none'} /></View>
      <View style={{ flexShrink: 1, alignItems: layout === 'stack' ? 'center' : 'flex-start', gap: 4 }}>
        <T v={big ? 'display' : 'cardTitle'} style={{ color: t.fg, textAlign: layout === 'stack' ? 'center' : 'left', fontSize: fs(big ? 1.72 : layout === 'stack' ? 1 : compact ? 1.06 : 1.16), lineHeight: fs(big ? 2.08 : 1.44) }}>
          {label}
        </T>
        {sub ? <Pill label={sub} bg={t.chipBg} fg={dark ? c.onHero : c.primaryText} plain={compact && layout === 'row'} /> : null}
      </View>
    </PressLink>
  );
}

/** Horizontal row of bento cards with the standard gap. */
export function BentoRow({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', gap: 8 }, style]}>{children}</View>;
}

/** Vertical stack inside a row (e.g. ভিডিও over অডিও beside the tall বয়ান card). */
export function BentoStack({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flex: 1, gap: 8 }, style]}>{children}</View>;
}
