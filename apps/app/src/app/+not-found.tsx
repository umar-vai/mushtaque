import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { API_BASE, api } from '@/lib/api';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { Button } from '@/components/Button';
import { Empty } from '@/components/Empty';
import { T } from '@/components/T';

const decode = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

/** Unknown address: first try the old-website redirect table (links inside migrated pages), then say so in Bangla. */
export default function NotFound() {
  const path = decode(usePathname()).replace(/\/+$/, '');
  const [searching, setSearching] = useState(true);
  useEffect(() => {
    let live = true;
    setSearching(true);
    api<{ to: string | null }>(`/resolve?path=${encodeURIComponent(path)}`)
      .then(({ to }) => {
        if (!live) return;
        if (!to || to === path) setSearching(false);
        else if (to.startsWith('/files/') || /^https?:/.test(to)) { setSearching(false); Linking.openURL(to.startsWith('/') ? `${API_BASE}${to}` : to); }
        else router.replace(to as never);
      })
      .catch(() => { if (live) setSearching(false); });
    return () => { live = false; };
  }, [path]);
  return (
    <Screen header={<AppBar title="ড. মুশতাক আহমদ" back />}>
      {searching ? <T tone="muted">পাতাটি খোঁজা হচ্ছে…</T> : (
        <View style={{ gap: 16 }}>
          <Empty title="পাতাটি পাওয়া যায়নি" body="হয়তো ঠিকানাটি বদলে গেছে।" />
          <Button label="হোমে যান" onPress={() => router.replace('/')} />
        </View>
      )}
    </Screen>
  );
}
