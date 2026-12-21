import { useEffect, useMemo, useState } from 'react';
import { Platform, View } from 'react-native';
import { DefaultTheme, Stack, ThemeProvider as NavigationTheme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { Amiri_400Regular } from '@expo-google-fonts/amiri/400Regular';
import { Amiri_700Bold } from '@expo-google-fonts/amiri/700Bold';
import { DEFAULT_FONT } from '@/theme/fontChoices';
import { loadPrefs, ThemeProvider, useTheme, type Prefs } from '@/theme/ThemeProvider';
import { Effects } from '@/components/Effects';
import { hydrateApiCache, prefetch } from '@/lib/api';
import { syncPrayerReminders } from '@/lib/prayerReminders';

SplashScreen.preventAutoHideAsync().catch(() => {});

/** Lists behind the tabs, fetched quietly after start-up. */
const MAIN_LISTS = ['/schedule', '/bayans', '/books', '/categories', '/notices', '/zikr', '/articles', '/duas'];

function Shell() {
  const { c, isDark } = useTheme();
  // The navigator and the window behind it use the theme colour, so nothing white shows between pages.
  const navigation = useMemo(() => ({
    ...DefaultTheme,
    dark: isDark,
    colors: { ...DefaultTheme.colors, background: c.bg, card: c.surface, text: c.ink, border: c.line, primary: c.primary },
  }), [c, isDark]);
  useEffect(() => {
    if (Platform.OS !== 'web') { SystemUI.setBackgroundColorAsync(c.bg).catch(() => {}); return; }
    document.documentElement.style.backgroundColor = c.bg;
    document.body.style.backgroundColor = c.bg;
    document.documentElement.style.setProperty('--focus', c.primaryText);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', c.bg);
  }, [c, isDark]);
  return (
    <NavigationTheme value={navigation}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }} />
        <Effects />
      </View>
    </NavigationTheme>
  );
}

export default function RootLayout() {
  // The default Bangla font and Arabic; a different chosen font is loaded with the preferences.
  const [loaded, error] = useFonts({ ...DEFAULT_FONT.files, Amiri_400Regular, Amiri_700Bold });
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  useEffect(() => { Promise.all([loadPrefs(), hydrateApiCache()]).then(([p]) => setPrefs(p)); }, []);
  const ready = (loaded || !!error) && !!prefs;
  useEffect(() => {
    if (!ready) return;
    SplashScreen.hideAsync().catch(() => {});
    if (Platform.OS === 'web') document.getElementById('boot')?.remove();
    const t = setTimeout(() => prefetch(MAIN_LISTS), 600);
    return () => clearTimeout(t);
  }, [ready]);
  // Keep the next 3 days of prayer reminders scheduled (no-op when off or on web).
  useEffect(() => { syncPrayerReminders(); }, []);
  if (!ready) return null;
  return (
    <SafeAreaProvider>
      <ThemeProvider initial={prefs}>
        <Shell />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
