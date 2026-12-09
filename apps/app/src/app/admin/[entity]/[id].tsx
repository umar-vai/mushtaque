import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { textToHtml } from '@drmushtaque/shared/pure';
import type { AdminEntity } from '@drmushtaque/shared';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { Button } from '@/components/Button';
import { Empty } from '@/components/Empty';
import { T } from '@/components/T';
import { FieldRow } from '@/components/admin/Fields';
import { ENTITIES, fromLocalInput, toLocalInput, youtubeId, type Field } from '@/lib/adminConfig';
import { ApiError, privateApi } from '@/lib/session';
import { useAdminMe } from '@/lib/adminMe';

const confirm = (msg: string) => (Platform.OS === 'web' ? Promise.resolve(window.confirm(msg)) : import('react-native').then(({ Alert }) =>
  new Promise<boolean>(res => Alert.alert('নিশ্চিত?', msg, [{ text: 'না', style: 'cancel', onPress: () => res(false) }, { text: 'হ্যাঁ, ডিলিট করুন', style: 'destructive', onPress: () => res(true) }]))));

const visible = (f: Field, v: Record<string, any>) => !f.when || v[f.when.field] === f.when.is;

/** Form value → API payload: dates to ISO, YouTube links to ids, plain text to paragraphs. */
function toPayload(fields: Field[], v: Record<string, any>) {
  const out: Record<string, any> = {};
  for (const f of fields) {
    if (!visible(f, v)) { out[f.name] = null; continue; }
    let x = v[f.name];
    if (typeof x === 'string') x = x.trim();
    if (x === '') x = null;
    if (f.type === 'datetime' && x) x = fromLocalInput(x) ?? x;
    if (f.name === 'youtubeId' && x) x = youtubeId(x);
    if (f.type === 'richtext' && x && !/<[a-z][^>]*>/i.test(x)) x = textToHtml(x);
    out[f.name] = x;
    if (f.sizeField) out[f.sizeField] = v[f.sizeField] ?? 0;
  }
  for (const k of ['status', 'kind']) if (out[k] === null) delete out[k];
  if (out.sortOrder == null) delete out.sortOrder;
  return out;
}

export default function AdminEdit() {
  const { c } = useTheme();
  const { entity, id } = useLocalSearchParams<{ entity: AdminEntity; id: string }>();
  const cfg = ENTITIES[entity];
  const isNew = id === 'new';
  const me = useAdminMe();
  const canSave = isNew ? me.add : me.edit;
  const [values, setValues] = useState<Record<string, any> | null>(isNew ? { status: 'published', kind: cfg?.fields.find(f => f.name === 'kind')?.options?.[0].value, isLive: false } : null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<{ id: number; slug: string; name: string }[]>([]);
  const needsCategories = !!cfg?.fields.some(f => f.fromCategories);

  useEffect(() => {
    if (needsCategories) privateApi<{ items: typeof categories }>('/admin/categories?limit=200').then(r => setCategories(r.items)).catch(() => setMessage('ক্যাটাগরি লিস্ট লোড হয়নি।'));
  }, [needsCategories]);

  useEffect(() => {
    if (isNew || !cfg) return;
    privateApi<Record<string, any>>(`/admin/${entity}/${id}`).then(row => {
      const v = { ...row };
      for (const f of cfg.fields) if (f.type === 'datetime') v[f.name] = toLocalInput(row[f.name]);
      setValues(v);
    }).catch(() => setMessage('লোড করা যায়নি।'));
  }, [entity, id, isNew, cfg]);

  if (!cfg) return <Screen header={<AppBar title="পাওয়া যায়নি" back />}><Empty title="এই অংশটি নেই" /></Screen>;
  const done = () => (router.canGoBack() ? router.back() : router.replace(`/admin/${entity}` as never));
  const set = (name: string, v: any) => setValues(prev => ({ ...prev, [name]: v }));

  const save = async () => {
    if (!values) return;
    // A video bayan's title may be left empty: the server takes it from YouTube.
    const titleFromYouTube = (f: Field) => f.name === 'title' && values.kind === 'video' && !!values.youtubeId;
    const missing = Object.fromEntries(cfg.fields.filter(f => f.required && visible(f, values) && !titleFromYouTube(f) && (values[f.name] == null || values[f.name] === '')).map(f => [f.name, 'এটি পূরণ করা দরকার']));
    setErrors(missing);
    if (Object.keys(missing).length) { setMessage('লাল চিহ্নিত ফিল্ডগুলো পূরণ করুন।'); return; }
    setSaving(true); setMessage(null);
    try {
      const body = JSON.stringify(toPayload(cfg.fields, values));
      if (isNew) await privateApi(`/admin/${entity}`, { method: 'POST', body });
      else await privateApi(`/admin/${entity}/${id}`, { method: 'PUT', body });
      done();
    } catch (e) {
      const err = e as ApiError;
      if (err.body?.error === 'duplicate') setMessage('এই লিংক (slug) বা আইডি আগে থেকেই আছে। অন্যটি দিন।');
      else if (err.body?.issues) {
        setErrors(Object.fromEntries(err.body.issues.map((i: any) => [i.path?.[0] ?? '', 'সঠিকভাবে লিখুন'])));
        setMessage('কিছু ফিল্ড ঠিক নেই।');
      } else setMessage(err.status === 401 || err.status === 403 ? 'আপনার পারমিশন নেই বা লগইনের মেয়াদ শেষ। আবার লগইন করুন।' : 'সেভ হয়নি। আবার চেষ্টা করুন।');
    } finally { setSaving(false); }
  };

  const remove = async () => {
    if (!(await confirm(`এই ${cfg.singular}টি ডিলিট করবেন? এটি সবার কাছ থেকে সরে যাবে।`))) return;
    try { await privateApi(`/admin/${entity}/${id}`, { method: 'DELETE' }); done(); }
    catch { setMessage('ডিলিট করা যায়নি।'); }
  };

  return (
    <Screen header={<AppBar title={isNew ? `নতুন ${cfg.singular}` : `${cfg.singular} সম্পাদনা`} subtitle={cfg.title} back />}>
      {!values ? <T tone="muted">{message ?? 'লোড হচ্ছে…'}</T> : (
        <View style={{ gap: 20 }}>
          {cfg.fields.filter(f => visible(f, values)).map(f => (
            <FieldRow key={f.name} field={f.fromCategories ? { ...f, options: [{ value: null, label: 'ক্যাটাগরি ছাড়া' }, ...categories.map(x => ({ value: f.fromCategories === 'id' ? x.id : x.slug, label: x.name }))] } : f} value={values[f.name]} onChange={v => set(f.name, v)} setOther={set} error={errors[f.name]} values={values} />
          ))}
          {message ? <T style={{ color: c.danger }}>{message}</T> : null}
          {canSave ? <Button label={saving ? 'সেভ হচ্ছে…' : 'সেভ করুন'} onPress={save} disabled={saving} /> : <T tone="muted">এটি সেভ করার পারমিশন আপনার নেই।</T>}
          {!isNew && me.remove ? <Button kind="secondary" label="ডিলিট করুন" onPress={remove} /> : null}
        </View>
      )}
    </Screen>
  );
}
