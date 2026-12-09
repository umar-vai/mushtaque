import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { T } from '@/components/T';
import { ENTITIES } from '@/lib/adminConfig';
import { privateApi } from '@/lib/session';
import { bnDate, bnTime } from '@/lib/bn';

type Row = { id: number; action: string; entity: string; entityId: string | null; at: string; actor: string | null; actorEmail: string | null };
const ACTION_BN: Record<string, string> = { create: 'অ্যাড করেছেন', update: 'এডিট করেছেন', delete: 'ডিলিট করেছেন', upload: 'আপলোড করেছেন', set_role: 'পারমিশন দিয়েছেন', remove_member: 'টিম থেকে রিমুভ করেছেন' };
const entityBn = (e: string) => (ENTITIES as Record<string, { singular: string }>)[e]?.singular ?? (e === 'user' ? 'ইউজার' : e === 'file' ? 'ফাইল' : e);

export default function AdminAudit() {
  const { c } = useTheme();
  const [items, setItems] = useState<Row[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => { privateApi<{ items: Row[] }>('/admin/audit').then(r => setItems(r.items)).catch(() => setError(true)); }, []);
  return (
    <Screen header={<AppBar title="অ্যাক্টিভিটি লগ" subtitle="সর্বশেষ ২০০টি" back />}>
      {error ? <T style={{ color: c.danger }}>লগ লোড হয়নি।</T> : !items ? <T tone="muted">লোড হচ্ছে…</T> : (
        <View style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, borderRadius: 10 }}>
          {items.map((r, i) => {
            const d = new Date(r.at.endsWith('Z') ? r.at : `${r.at}Z`);
            return (
              <View key={r.id} style={{ padding: 14, borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
                <T>{r.actor ?? r.actorEmail ?? 'অজানা'} একটি {entityBn(r.entity)} {ACTION_BN[r.action] ?? r.action}{r.entityId && r.entity !== 'user' ? ` (#${r.entityId.split('/').pop()})` : ''}</T>
                <T v="meta" tone="muted">{bnDate(d, { year: true })} · {bnTime(d)}</T>
              </View>
            );
          })}
        </View>
      )}
    </Screen>
  );
}
