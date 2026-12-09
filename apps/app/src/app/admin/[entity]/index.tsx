import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Plus } from '@/components/icons';
import type { AdminEntity } from '@drmushtaque/shared';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { Button } from '@/components/Button';
import { Empty } from '@/components/Empty';
import { T } from '@/components/T';
import { Input, ListRow } from '@/components/admin/Fields';
import { ENTITIES } from '@/lib/adminConfig';
import { useAdminMe } from '@/lib/adminMe';
import { privateApi } from '@/lib/session';
import { bn } from '@/lib/bn';

const PAGE = 50;

export default function AdminList() {
  const { c, fs } = useTheme();
  const { entity } = useLocalSearchParams<{ entity: AdminEntity }>();
  const cfg = ENTITIES[entity];
  const me = useAdminMe();
  const [q, setQ] = useState('');
  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback((offset = 0) => {
    if (!cfg) return;
    setLoading(true);
    privateApi<{ items: any[]; total: number }>(`/admin/${entity}?limit=${PAGE}&offset=${offset}${q ? `&q=${encodeURIComponent(q)}` : ''}`)
      .then(r => { setItems(prev => (offset ? [...prev, ...r.items] : r.items)); setTotal(r.total); setError(false); })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [entity, q, cfg]);

  useEffect(() => { const t = setTimeout(() => load(0), 300); return () => clearTimeout(t); }, [load]);
  useFocusEffect(useCallback(() => { load(0); }, [load])); // refresh after editing

  const publish = (rowId: number) => privateApi(`/admin/${entity}/${rowId}/publish`, { method: 'POST' })
    .then(() => setItems(prev => prev.map(x => (x.id === rowId ? { ...x, status: 'published' } : x))))
    .catch(() => setError(true));

  if (cfg && !me.sections.includes(entity)) return <Screen header={<AppBar title={cfg.title} back />}><Empty title="এই সেকশনের পারমিশন আপনার নেই" /></Screen>;
  if (!cfg) return <Screen header={<AppBar title="পাওয়া যায়নি" back />}><Empty title="এই অংশটি নেই" /></Screen>;
  return (
    <Screen header={<AppBar title={cfg.title} subtitle={loading ? 'লোড হচ্ছে…' : `মোট ${bn(total)}টি`} back />}>
      <View style={{ gap: 12 }}>
        {me.add ? <Button label={`নতুন ${cfg.singular} অ্যাড করুন`} icon={<Plus color={c.onPrimary} size={fs(1.2)} strokeWidth={1.75} />} onPress={() => router.push(`/admin/${entity}/new`)} /> : null}
        <Input value={q} onChangeText={setQ} placeholder="সার্চ করুন…" accessibilityLabel="সার্চ করুন" />
        {error ? <T style={{ color: c.danger }}>লিস্ট লোড হয়নি। ইন্টারনেট চেক করে আবার চেষ্টা করুন।</T> : null}
        {!loading && !error && items.length === 0 ? <Empty title={q ? 'কিছু পাওয়া যায়নি' : `এখনো কোনো ${cfg.singular} নেই`} /> : null}
        {items.length ? (
          <View style={{ backgroundColor: c.surface, borderRadius: 10, borderWidth: 1, borderColor: c.line, overflow: 'hidden', marginTop: 4 }}>
            {items.map((r, i) => (
              <View key={r.id} style={i === 0 ? { marginTop: -1 } : undefined}>
                <ListRow title={cfg.listTitle(r)} meta={cfg.listMeta?.(r)} onPress={() => router.push(`/admin/${entity}/${r.id}`)} />
                {r.status === 'draft' && me.edit ? (
                  <View style={{ paddingHorizontal: 16, paddingBottom: 12, alignItems: 'flex-start' }}>
                    <Button full={false} label="পাবলিশ করুন" accessibilityLabel={`পাবলিশ করুন: ${cfg.listTitle(r)}`} onPress={() => publish(r.id)} />
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}
        {items.length < total ? <Button kind="secondary" label="আরও দেখুন" onPress={() => load(items.length)} /> : null}
      </View>
    </Screen>
  );
}
