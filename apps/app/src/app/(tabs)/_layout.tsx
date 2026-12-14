import { Platform, View } from 'react-native';
import { Stack } from 'expo-router';
import { BottomTabs, TopNav } from '@/components/TabBar';
import { useTheme } from '@/theme/ThemeProvider';

const TAB_ROOTS = new Set(['index', 'bayan/index', 'kitab/index', 'schedule', 'more']);

/**
 * Main shell: our own labeled tab bar (phone) / top navigation (desktop) around a Stack.
 * A Stack (not a tab navigator) keeps every screen deep-linkable (shared links, push notifications)
 * and gives a natural back button, while the tab bar stays visible on every screen so older users
 * can always get home.
 */
export default function Shell() {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <TopNav />
      <View style={{ flex: 1 }}>
        {/* Switching tabs is instant; opening a page inside a tab cross-fades. */}
        <Stack screenOptions={({ route }) => ({
          headerShown: false,
          contentStyle: { backgroundColor: c.bg },
          animation: Platform.OS === 'web' || TAB_ROOTS.has(route.name) ? 'none' : 'fade',
          animationDuration: 180,
        })} />
      </View>
      <BottomTabs />
    </View>
  );
}
