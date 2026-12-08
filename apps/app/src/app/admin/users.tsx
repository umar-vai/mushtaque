import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { Chip } from '@/components/Button';
import { T } from '@/components/T';
import { Input } from '@/components/admin/Fields';
import { privateApi, type Role } from '@/lib/session';
import { useAdminMe } from '@/lib/adminMe';

type U = { id: string; name: string; email: string; role: Role };
const ROLES: { value: Role; label: string }[] = [{ value: 'user', label: 'সাধারণ' }, { value: 'editor', label: 'সম্পাদক' }, { value: 'admin', label: 'পরিচালক' }];

export default function AdminUsers() {
  const { c } = useTheme();
  const me = useAdminMe();
  const [q, setQ] = useState('');
  const [items, setItems] = useState<U[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(() => {
    privateApi<{ items: U[] }>(`/admin/users${q ? `?q=${encodeURIComponent(q)}` : ''}`).then(r => setItems(r.items)).catch(() => setMessage('তালিকা আনা যায়নি।'));
  }, [q]);
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const setRole = async (u: U, role: Role) => {
    setMessage(null);
    try {
      await privateApi(`/admin/users/${u.id}/role`, { method: 'PUT', body: JSON.stringify({ role }) });
      setItems(prev => prev.map(x => (x.id === u.id ? { ...x, role } : x)));
    } catch { setMessage('অনুমতি বদলানো যায়নি।'); }
  };

  if (me.role !== 'admin') return <Screen header={<AppBar title="ব্যবহারকারী" back />}><T>এই অংশ শুধু পরিচালকদের জন্য।</T></Screen>;
  return (
    <Screen header={<AppBar title="ব্যবহারকারী ও অনুমতি" back />}>
      <View style={{ gap: 12 }}>
        <T tone="muted">কাউকে সম্পাদক করতে, তাঁকে আগে একবার অ্যাপে বা ওয়েবসাইটে Google দিয়ে প্রবেশ করতে বলুন। তারপর এখানে তাঁর নাম খুঁজুন।</T>
        <T v="meta" tone="muted">সম্পাদক: সব বিষয়বস্তু বদলাতে পারেন। পরিচালক: এর সাথে অনুমতিও দিতে পারেন।</T>
        <Input value={q} onChangeText={setQ} placeholder="নাম বা ইমেইল দিয়ে খুঁজুন…" accessibilityLabel="খুঁজুন" />
        {message ? <T style={{ color: c.danger }}>{message}</T> : null}
        {items.map(u => (
          <View key={u.id} style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, borderRadius: 10, padding: 14, gap: 10 }}>
            <View>
              <T v="bodyMedium">{u.name}</T>
              <T v="meta" tone="muted">{u.email}</T>
            </View>
            {u.id === me.id ? <T v="meta" tone="gold">এটি আপনি</T> : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {ROLES.map(r => <Chip key={r.value} label={r.label} selected={u.role === r.value} onPress={() => setRole(u, r.value)} />)}
              </View>
            )}
          </View>
        ))}
      </View>
    </Screen>
  );
}
