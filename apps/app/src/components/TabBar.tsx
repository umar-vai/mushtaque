import { View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, usePathname } from 'expo-router';
import { CalendarDays, Ellipsis, House, Layers, Play, Search } from '@/components/icons';
import type { LucideIcon } from 'lucide-react-native';
import { cardShadow, desktopBreakpoint, minTapTarget, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { T } from './T';
import { BrandMark } from './BrandMark';
import { Tap } from './Motion';
import { TextSizeControl } from './TextSizeControl';
import { Atmosphere, Pattern } from './Bento';

export const TABS: { href: string; label: string; Icon: LucideIcon; match: (p: string) => boolean }[] = [
  { href: '/', label: 'প্রচ্ছদ', Icon: House, match: p => p === '/' || p === '/amal' },
  { href: '/bayan', label: 'বয়ান', Icon: Play, match: p => p.startsWith('/bayan') },
  { href: '/schedule', label: 'সফরসূচি', Icon: CalendarDays, match: p => p.startsWith('/schedule') },
  { href: '/kitab', label: 'লাইব্রেরি', Icon: Layers, match: p => p.startsWith('/kitab') },
  { href: '/more', label: 'আরও', Icon: Ellipsis, match: p => ['/more', '/page', '/articles', '/settings', '/duas', '/saved', '/search', '/account'].some(x => p.startsWith(x)) },
];

/** Bottom tab bar (phone). Labeled icons; the active tab sits on a soft sage tile. Switching is instant: it happens all day. */
export function BottomTabs() {
  const { c, fs } = useTheme();
  const insets = useSafeAreaInsets();
  const path = usePathname();
  const { width } = useWindowDimensions();
  if (width >= desktopBreakpoint) return null;
  // The longest label (সফরসূচি) is about 3.7em: past this size neighbouring labels would run into each other.
  const labelSize = Math.min(fs(0.84), Math.floor((width - 18) / TABS.length / 3.7));
  return (
    <View accessibilityRole="tablist" style={[{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: c.line, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, backgroundColor: c.surface, paddingTop: 7, paddingHorizontal: 9, paddingBottom: Math.max(insets.bottom, 8), overflow: 'hidden' }, cardShadow]}>
      <Atmosphere variant="surface" opacity={0.84} />
      {TABS.map(({ href, label, Icon, match }) => {
        const on = match(path);
        return (
          <Tap key={href} scaleTo={0.96} accessibilityRole="tab" aria-selected={on} accessibilityLabel={label}
            onPress={() => router.navigate(href as never)}
            style={{ flex: 1, minWidth: 0, minHeight: 62, alignItems: 'center', justifyContent: 'center', gap: 1, borderRadius: radius.md }}>
            {on ? <View style={{ position: 'absolute', top: 0, left: 2, right: 2, bottom: 0, borderRadius: radius.md, backgroundColor: c.primarySoft }} /> : null}
            {/* position: relative keeps the icon and label painted above the (positioned) tile */}
            <View style={{ position: 'relative' }}><Icon color={c.primaryText} size={27} strokeWidth={2.2} fill={on && href === '/' ? c.primarySoft : 'none'} /></View>
            <T v="label" style={{ position: 'relative', textAlign: 'center', fontSize: labelSize, lineHeight: Math.round(labelSize * 1.35), color: on ? c.primaryText : c.ink }}>{label}</T>
          </Tap>
        );
      })}
    </View>
  );
}

/** Top navigation (desktop web ≥1024px). */
export function TopNav() {
  const { c } = useTheme();
  const path = usePathname();
  const { width } = useWindowDimensions();
  if (width < desktopBreakpoint) return null;
  const links = [...TABS.slice(0, 4), { href: '/amal', label: 'যিকির', match: (p: string) => p.startsWith('/amal') }, { href: '/duas', label: 'দোয়া-দূরূদ', match: (p: string) => p.startsWith('/duas') }, { href: '/page/মাদ্রাসা', label: 'মাদ্রাসা', match: (p: string) => decodeURIComponent(p) === '/page/মাদ্রাসা' }, { href: '/more', label: 'আরও', match: (p: string) => p === '/more' }];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 24, paddingVertical: 12, paddingHorizontal: 48, borderBottomWidth: 1, borderBottomColor: c.line, backgroundColor: c.surface, overflow: 'hidden' }}>
      <Atmosphere variant="surface" opacity={0.72} />
      <Pattern size={92} corner="tr" opacity={0.08} />
      <Tap accessibilityRole="link" onPress={() => router.navigate('/')} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <BrandMark size={38} />
        <T v="appTitle">ড. মুশতাক আহমদ</T>
      </Tap>
      <View accessibilityRole="menubar" style={{ flexDirection: 'row', gap: 4, flex: 1, flexWrap: 'wrap' }}>
        {links.map(l => {
          const on = l.match(path);
          return (
            <Tap key={l.href} accessibilityRole="link" accessibilityState={{ selected: on }} onPress={() => router.navigate(l.href as never)}
              style={state => ({ minHeight: minTapTarget, paddingHorizontal: 12, borderRadius: radius.inner, justifyContent: 'center', backgroundColor: on ? c.primarySoft : (state as { hovered?: boolean }).hovered ? c.sage : 'transparent' })}>
              <T style={{ color: on ? c.primaryText : c.ink2 }}>{l.label}</T>
            </Tap>
          );
        })}
      </View>
      <Tap accessibilityRole="link" accessibilityLabel="সার্চ করুন" onPress={() => router.navigate('/search' as never)}
        style={{ width: minTapTarget, height: minTapTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: c.surface }}>
        <Search color={c.ink2} size={24} strokeWidth={1.75} />
      </Tap>
      <TextSizeControl />
    </View>
  );
}
