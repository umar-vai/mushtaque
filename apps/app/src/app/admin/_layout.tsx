import { Platform, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { Button } from '@/components/Button';
import { T } from '@/components/T';
import { useMe } from '@/lib/session';
import { AdminMeContext } from '@/lib/adminMe';

/**
 * Admin area. This guard is for the interface only: every /api/admin call is checked again on the server.
 */
export default function AdminLayout() {
  const { c } = useTheme();
  const { me, loading } = useMe();
  if (loading) return <Screen header={<AppBar title="পরিচালনা" />}><T tone="muted">লোড হচ্ছে…</T></Screen>;
  if (!me || me.role === 'user') {
    return (
      <Screen header={<AppBar title="পরিচালনা" back />}>
        <View style={{ gap: 16 }}>
          <T>{me ? 'এই অংশ শুধু সম্পাদক ও পরিচালকদের জন্য। অনুমতি পেতে পরিচালকের সাথে যোগাযোগ করুন।' : 'পরিচালনা প্যানেলে যেতে আগে প্রবেশ করুন।'}</T>
          <Button label={me ? 'হোমে ফিরে যান' : 'প্রবেশ করুন'} onPress={() => router.replace(me ? '/' : '/account')} />
        </View>
      </Screen>
    );
  }
  return (
    <AdminMeContext.Provider value={me}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg }, animation: Platform.OS === 'web' ? 'none' : 'default' }} />
    </AdminMeContext.Provider>
  );
}
