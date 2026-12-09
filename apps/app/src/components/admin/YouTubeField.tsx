import { useEffect, useRef, useState } from 'react';
import { Image, View } from 'react-native';
import { parseYouTubeId } from '@drmushtaque/shared/pure';
import type { YouTubeMeta } from '@drmushtaque/shared';
import { radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { ApiError, privateApi } from '@/lib/session';
import { T } from '@/components/T';
import { Enter } from '@/components/Motion';
import { Input } from './Fields';

const ERRORS: Record<string, string> = {
  bad_link: 'এটি YouTube ভিডিওর লিংক মনে হচ্ছে না। ভিডিওর পুরো লিংকটি দিন।',
  not_found: 'ভিডিওটি পাওয়া যায়নি। এটি ডিলিট করা বা প্রাইভেট হতে পারে।',
  not_embeddable: 'এই ভিডিওটি অন্য ওয়েবসাইটে চালানো বন্ধ রাখা আছে (YouTube সেটিং)। তাই আমাদের অ্যাপে চলবে না।',
};

/**
 * Paste a YouTube link: shows YouTube's own thumbnail and title right away and fills the title field
 * (unless the admin already typed their own). The video itself stays on YouTube and plays in our player.
 */
export function YouTubeField({ value, onChange, title, setTitle }: {
  value: string | null; onChange: (v: string) => void; title: string | null; setTitle: (t: string) => void;
}) {
  const { c } = useTheme();
  const [meta, setMeta] = useState<YouTubeMeta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const autoTitle = useRef<string | null>(null);
  const titleRef = useRef(title);
  titleRef.current = title;
  const id = parseYouTubeId(value);

  useEffect(() => {
    setError(null);
    if (!value?.trim()) { setMeta(null); return; }
    if (!id) { setMeta(null); setError(ERRORS.bad_link); return; }
    if (meta?.id === id) return;
    let live = true;
    setBusy(true);
    const t = setTimeout(() => {
      privateApi<YouTubeMeta>(`/admin/youtube?url=${encodeURIComponent(id)}`)
        .then(m => {
          if (!live) return;
          setMeta(m);
          // Fill the title unless the admin wrote their own.
          const cur = titleRef.current?.trim() ?? '';
          if (!cur || cur === autoTitle.current) { setTitle(m.title); autoTitle.current = m.title; }
        })
        .catch((e: ApiError) => { if (live) { setMeta(null); setError(ERRORS[e.body?.error] ?? 'YouTube থেকে লোড করা যায়নি। একটু পরে আবার চেষ্টা করুন।'); } })
        .finally(() => { if (live) setBusy(false); });
    }, 350);
    return () => { live = false; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, value]);

  return (
    <View style={{ gap: 10 }}>
      <Input value={value ?? ''} onChangeText={onChange} placeholder="যেমন https://youtu.be/…" autoCapitalize="none" autoCorrect={false}
        keyboardType="url" accessibilityLabel="YouTube ভিডিওর লিংক" />
      {busy && !meta ? <T v="meta" tone="muted">YouTube থেকে তথ্য আনা হচ্ছে…</T> : null}
      {error ? <T v="meta" style={{ color: c.danger }}>{error}</T> : null}
      {meta ? (
        <Enter key={meta.id} variant="rise" style={{ flexDirection: 'row', gap: 12, padding: 10, borderRadius: radius.md, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface }}>
          <Image source={{ uri: meta.thumbnail }} style={{ width: 160, aspectRatio: 16 / 9, borderRadius: 6, backgroundColor: c.surface2 }} resizeMode="cover" accessibilityIgnoresInvertColors />
          <View style={{ flex: 1, gap: 4, justifyContent: 'center' }}>
            <T v="bodyMedium" numberOfLines={3}>{meta.title}</T>
            <T v="meta" tone="muted">{meta.channel} · অ্যাপে এভাবেই দেখাবে</T>
          </View>
        </Enter>
      ) : null}
    </View>
  );
}
