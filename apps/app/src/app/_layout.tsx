import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { TiroBangla_400Regular } from '@expo-google-fonts/tiro-bangla';
import { HindSiliguri_400Regular, HindSiliguri_500Medium, HindSiliguri_600SemiBold } from '@expo-google-fonts/hind-siliguri';
import { Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';
import { syncPrayerReminders } from '@/lib/prayerReminders';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Shell() {
  const { scheme, c } = useTheme();
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }} />
    </>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    TiroBangla_400Regular, HindSiliguri_400Regular, HindSiliguri_500Medium, HindSiliguri_600SemiBold, Amiri_400Regular, Amiri_700Bold,
  });
  useEffect(() => { if (loaded || error) SplashScreen.hideAsync().catch(() => {}); }, [loaded, error]);
  // Keep the next 3 days of prayer reminders scheduled (no-op when off or on web).
  useEffect(() => { syncPrayerReminders(); }, []);
  if (!loaded && !error) return null;
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Shell />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
