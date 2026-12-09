import { Pressable, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, usePathname } from 'expo-router';
import { BookOpen, Ellipsis, House, PlayCircle, Sparkles, Search } from '@/components/icons';
import type { LucideIcon } from 'lucide-react-native';
import { desktopBreakpoint, minTapTarget } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { T } from './T';
import { BrandMark } from './BrandMark';
import { Tap, Toggle } from './Motion';
import { TextSizeControl } from './TextSizeControl';

export const TABS: { href: string; label: string; Icon: LucideIcon; match: (p: string) => boolean }[] = [
  { href: '/', label: 'হোম', Icon: House, match: p => p === '/' },
  { href: '/bayan', label: 'বয়ান', Icon: PlayCircle, match: p => p.startsWith('/bayan') },
  { href: '/kitab', label: 'কিতাব', Icon: BookOpen, match: p => p.startsWith('/kitab') },
  { href: '/amal', label: 'আমল', Icon: Sparkles, match: p => p.startsWith('/amal') },
  { href: '/more', label: 'আরও', Icon: Ellipsis, match: p => ['/more', '/page', '/articles', '/schedule', '/settings', '/duas', '/saved', '/search', '/account'].some(x => p.startsWith(x)) },
];

/** Bottom tab bar (phone). Labeled icons, pill on the active tab (grows in when selected), 60px tall targets. */
export function BottomTabs() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const path = usePathname();
  const { width } = useWindowDimensions();
  if (width >= desktopBreakpoint) return null;
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.surface, paddingTop: 4, paddingHorizontal: 4, paddingBottom: Math.max(insets.bottom, 10) }}>
      {TABS.map(({ href, label, Icon, match }) => {
        const on = match(path);
        return (
          <Tap key={href} scaleTo={0.92} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={label}
            onPress={() => router.navigate(href as never)}
            style={{ flex: 1, minHeight: 60, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 12 }}>
            <View style={{ width: 56, height: 32, alignItems: 'center', justifyContent: 'center' }}>
              <Toggle on={on} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 16, backgroundColor: c.primarySoft }} />
              {/* position: relative keeps the icon painted above the (positioned) pill */}
              <View style={{ position: 'relative' }}><Icon color={on ? c.primaryText : c.muted} size={26} strokeWidth={1.75} /></View>
            </View>
            <T v="label" style={{ color: on ? c.primaryText : c.muted }}>{label}</T>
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
  const links = [...TABS.slice(0, 4), { href: '/duas', label: 'দোয়া-দূরূদ', match: (p: string) => p.startsWith('/duas') }, { href: '/page/মাদ্রাসা', label: 'মাদ্রাসা', match: (p: string) => decodeURIComponent(p) === '/page/মাদ্রাসা' }, { href: '/more', label: 'আরও', match: (p: string) => p === '/more' }];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 24, paddingVertical: 12, paddingHorizontal: 48, borderBottomWidth: 1, borderBottomColor: c.line, backgroundColor: c.surface }}>
      <Pressable accessibilityRole="link" onPress={() => router.navigate('/')} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <BrandMark size={38} />
        <T v="appTitle">ড. মুশতাক আহমদ</T>
      </Pressable>
      <View accessibilityRole="menubar" style={{ flexDirection: 'row', gap: 4, flex: 1, flexWrap: 'wrap' }}>
        {links.map(l => {
          const on = l.match(path);
          return (
            <Pressable key={l.href} accessibilityRole="link" accessibilityState={{ selected: on }} onPress={() => router.navigate(l.href as never)}
              style={(state) => ({ minHeight: minTapTarget, paddingHorizontal: 12, borderRadius: 10, justifyContent: 'center', backgroundColor: on ? c.primarySoft : (state as { hovered?: boolean }).hovered ? c.surface2 : 'transparent' })}>
              <T style={{ color: on ? c.primaryText : c.ink2 }}>{l.label}</T>
            </Pressable>
          );
        })}
      </View>
      <Pressable accessibilityRole="link" accessibilityLabel="সার্চ করুন" onPress={() => router.navigate('/search' as never)}
        style={{ width: minTapTarget, height: minTapTarget, alignItems: 'center', justifyContent: 'center' }}>
        <Search color={c.ink2} size={24} strokeWidth={1.75} />
      </Pressable>
      <TextSizeControl />
    </View>
  );
}
