import { useCallback, useEffect, useState } from 'react';
import { Platform, View, Alert } from 'react-native';
import { Pencil, Trash2, UserPlus } from '@/components/icons';
import { ADMIN_ENTITIES } from '@drmushtaque/shared/pure';
import type { Access, AdminEntity } from '@drmushtaque/shared';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { Button, Chip } from '@/components/Button';
import { Card } from '@/components/Card';
import { SectionTitle } from '@/components/Ornament';
import { T } from '@/components/T';
import { Input } from '@/components/admin/Fields';
import { ENTITIES, ENTITY_ORDER } from '@/lib/adminConfig';
import { ApiError, privateApi } from '@/lib/session';
import { useAdminMe } from '@/lib/adminMe';

type Member = Access & { email: string; name: string | null; signedIn: boolean; fixed: boolean; role: 'user' | 'editor' | 'admin' };
type Draft = Access & { email: string; role: 'editor' | 'admin' };

const EMPTY: Draft = { email: '', role: 'editor', sections: ['bayans', 'schedule', 'notices'], add: true, edit: true, remove: false };
const ERRORS: Record<string, string> = {
  invalid: 'সঠিক ইমেইল দিন এবং অন্তত একটি সেকশন সিলেক্ট করুন।',
  cannot_change_self: 'নিজের পারমিশন নিজে বদলানো যায় না।',
  fixed_admin: 'ইনি মেইন অ্যাডমিন। এই পারমিশন প্যানেল থেকে বদলানো যায় না।',
};

const ask = (msg: string) => (Platform.OS === 'web'
  ? Promise.resolve(window.confirm(msg))
  : new Promise<boolean>(res => Alert.alert('নিশ্চিত?', msg, [{ text: 'না', style: 'cancel', onPress: () => res(false) }, { text: 'হ্যাঁ', style: 'destructive', onPress: () => res(true) }])));

const summary = (m: Member) => {
  if (m.role === 'admin') return 'সবকিছু করতে পারেন, টিমও ম্যানেজ করেন';
  const actions = [m.add && 'অ্যাড', m.edit && 'এডিট', m.remove && 'ডিলিট'].filter(Boolean).join(', ') || 'শুধু দেখা';
  return `${actions} · ${ENTITY_ORDER.filter(e => m.sections.includes(e)).map(e => ENTITIES[e].title).join(', ')}`;
};

/** Admins add managers here by Google e-mail and choose what each of them may do. */
export default function AdminTeam() {
  const { c, fs } = useTheme();
  const me = useAdminMe();
  const [items, setItems] = useState<Member[] | null>(null);
  const [form, setForm] = useState<Draft | null>(null);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    privateApi<{ items: Member[] }>('/admin/team').then(r => setItems(r.items)).catch(() => setMessage('লিস্ট লোড হয়নি।'));
  }, []);
  useEffect(() => { if (me.role === 'admin') load(); }, [load, me.role]);

  const send = async (path: string, init: RequestInit) => {
    setBusy(true); setMessage(null);
    try { await privateApi(path, init); setForm(null); load(); }
    catch (e) { setMessage(ERRORS[(e as ApiError).body?.error] ?? 'সেভ হয়নি। আবার চেষ্টা করুন।'); }
    finally { setBusy(false); }
  };
  const save = () => form && send('/admin/team', { method: 'PUT', body: JSON.stringify({ ...form, email: form.email.trim().toLowerCase() }) });
  const remove = async (m: Member) => {
    if (await ask(`${m.name ?? m.email}-কে টিম থেকে রিমুভ করবেন?`)) send(`/admin/team/${encodeURIComponent(m.email)}`, { method: 'DELETE' });
  };
  const toggleSection = (s: AdminEntity) => form && setForm({ ...form, sections: form.sections.includes(s) ? form.sections.filter(x => x !== s) : [...form.sections, s] });

  if (me.role !== 'admin') return <Screen header={<AppBar title="টিম" back />}><T>এই অংশ শুধু অ্যাডমিনদের জন্য।</T></Screen>;
  return (
    <Screen header={<AppBar title="টিম মেম্বার" subtitle="কে কী করতে পারবেন" back />}>
      <View style={{ gap: 12 }}>
        {form ? (
          <Card>
            <T v="cardTitle">{editing ? 'পারমিশন এডিট করুন' : 'নতুন মেম্বার'}</T>
            <T v="bodyMedium">Gmail অ্যাড্রেস</T>
            <Input value={form.email} onChangeText={email => setForm({ ...form, email })} editable={!editing} placeholder="name@gmail.com"
              autoCapitalize="none" autoCorrect={false} keyboardType="email-address" accessibilityLabel="Gmail অ্যাড্রেস" />
            <T v="bodyMedium">রোল</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Chip label="ম্যানেজার" selected={form.role === 'editor'} onPress={() => setForm({ ...form, role: 'editor' })} />
              <Chip label="অ্যাডমিন" selected={form.role === 'admin'} onPress={() => setForm({ ...form, role: 'admin' })} />
            </View>
            {form.role === 'admin' ? <T v="meta" tone="muted">অ্যাডমিন সবকিছু করতে পারেন, অন্যদের অ্যাড বা রিমুভও করতে পারেন।</T> : (
              <>
                <T v="bodyMedium">কী করতে পারবেন</T>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  <Chip label="নতুন অ্যাড" selected={form.add} onPress={() => setForm({ ...form, add: !form.add })} />
                  <Chip label="এডিট" selected={form.edit} onPress={() => setForm({ ...form, edit: !form.edit })} />
                  <Chip label="ডিলিট" selected={form.remove} onPress={() => setForm({ ...form, remove: !form.remove })} />
                </View>
                <T v="bodyMedium">কোন কোন সেকশনে</T>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {ENTITY_ORDER.map(s => <Chip key={s} label={ENTITIES[s].title} selected={form.sections.includes(s)} onPress={() => toggleSection(s)} />)}
                  <Chip label="সবগুলো" selected={form.sections.length === ADMIN_ENTITIES.length}
                    onPress={() => setForm({ ...form, sections: form.sections.length === ADMIN_ENTITIES.length ? [] : [...ADMIN_ENTITIES] })} />
                </View>
              </>
            )}
            {message ? <T style={{ color: c.danger }}>{message}</T> : null}
            <Button label={busy ? 'সেভ হচ্ছে…' : 'সেভ করুন'} disabled={busy} onPress={save} />
            <View style={{ flexDirection: 'row' }}><Button kind="secondary" label="ক্যান্সেল" onPress={() => { setForm(null); setMessage(null); }} /></View>
          </Card>
        ) : (
          <>
            <T tone="muted">মেম্বারের Gmail অ্যাড্রেস দিন। তিনি ওই Gmail দিয়ে লগইন করলেই অ্যাডমিন প্যানেল পাবেন।</T>
            <Button label="নতুন মেম্বার অ্যাড করুন" icon={<UserPlus color={c.onPrimary} size={fs(1.2)} strokeWidth={1.75} />}
              onPress={() => { setEditing(false); setMessage(null); setForm(EMPTY); }} />
            {message ? <T style={{ color: c.danger }}>{message}</T> : null}
          </>
        )}

        <SectionTitle>বর্তমান টিম</SectionTitle>
        {!items ? <T tone="muted">লোড হচ্ছে…</T> : items.map(m => (
          <Card key={m.email}>
            <View>
              <T v="bodyMedium">{m.name ?? m.email}</T>
              {m.name ? <T v="meta" tone="muted">{m.email}</T> : null}
              <T v="meta" tone="gold">{m.role === 'admin' ? (m.fixed ? 'মেইন অ্যাডমিন' : 'অ্যাডমিন') : 'ম্যানেজার'}{m.signedIn ? '' : ' · এখনো লগইন করেননি'}</T>
              <T v="meta" tone="ink2">{summary(m)}</T>
            </View>
            {m.email === me.email.toLowerCase() ? <T v="meta" tone="muted">এটি আপনি</T> : m.fixed ? null : (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Button kind="secondary" label="এডিট" icon={<Pencil color={c.ink} size={fs(1.1)} strokeWidth={1.75} />}
                  onPress={() => { setEditing(true); setMessage(null); setForm({ email: m.email, role: m.role === 'admin' ? 'admin' : 'editor', sections: m.sections, add: m.add, edit: m.edit, remove: m.remove }); }} />
                <Button kind="secondary" label="রিমুভ" icon={<Trash2 color={c.ink} size={fs(1.1)} strokeWidth={1.75} />} onPress={() => remove(m)} />
              </View>
            )}
          </Card>
        ))}
      </View>
    </Screen>
  );
}
