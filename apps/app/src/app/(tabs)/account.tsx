import { useState } from 'react';
import { Image, View } from 'react-native';
import { router } from 'expo-router';
import { LayoutDashboard, LogOut } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { SectionTitle } from '@/components/Ornament';
import { Button } from '@/components/Button';
import { T } from '@/components/T';
import { GoogleMark } from '@/components/GoogleMark';
import { signInWithGoogle, signOut, useMe } from '@/lib/session';

const ROLE_BN = { user: 'সাধারণ ব্যবহারকারী', editor: 'সম্পাদক', admin: 'পরিচালক' } as const;

export default function Account() {
  const { c, fs } = useTheme();
  const { me, loading } = useMe();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = async () => {
    setBusy(true); setError(null);
    const res = await signInWithGoogle('/account').catch(() => ({ error: true }));
    if (res && 'error' in res && res.error) setError('প্রবেশ করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।');
    setBusy(false);
  };

  return (
    <Screen header={<AppBar title="আমার হিসাব" back />}>
      {loading ? <T tone="muted">লোড হচ্ছে…</T> : !me ? (
        <View style={{ gap: 16 }}>
          <SectionTitle first>প্রবেশ করুন</SectionTitle>
          <T>Google (Gmail) দিয়ে প্রবেশ করলে আপনার যিকিরের হিসাব ও সংরক্ষিত তালিকা থেকে যাবে। ফোন বদলালেও হারাবে না।</T>
          <T tone="muted">প্রবেশ না করেও সব পড়া, শোনা ও দেখা যায়।</T>
          <Button label={busy ? 'অপেক্ষা করুন…' : 'Google দিয়ে প্রবেশ করুন'} icon={<GoogleMark size={fs(1.2)} />} onPress={signIn} disabled={busy} />
          {error ? <T style={{ color: c.danger }}>{error}</T> : null}
        </View>
      ) : (
        <View style={{ gap: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, borderRadius: 10, padding: 16 }}>
            {me.image ? <Image source={{ uri: me.image }} style={{ width: 56, height: 56, borderRadius: 28 }} accessibilityIgnoresInvertColors /> : null}
            <View style={{ flex: 1 }}>
              <T v="cardTitle">{me.name}</T>
              <T v="meta" tone="muted">{me.email}</T>
              <T v="meta" tone="gold">{ROLE_BN[me.role]}</T>
            </View>
          </View>
          <T tone="muted">আপনার আমলের হিসাব ও সংরক্ষিত তালিকা এই হিসাবে রাখা হচ্ছে।</T>
          {me.role !== 'user' ? (
            <Button label="পরিচালনা প্যানেল" icon={<LayoutDashboard color={c.onPrimary} size={fs(1.2)} strokeWidth={1.75} />} onPress={() => router.push('/admin')} />
          ) : null}
          <Button kind="secondary" label="বের হোন" icon={<LogOut color={c.ink} size={fs(1.2)} strokeWidth={1.75} />} onPress={async () => { await signOut(); router.replace('/account'); }} />
        </View>
      )}
    </Screen>
  );
}
