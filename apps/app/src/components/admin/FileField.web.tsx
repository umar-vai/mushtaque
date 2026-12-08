import { useRef, useState } from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Button } from '@/components/Button';
import { T } from '@/components/T';
import type { Field } from '@/lib/adminConfig';
import { keyFor, uploadFile } from '@/lib/upload';
import { bn } from '@/lib/bn';

/** Web: pick a file from the computer and upload it to R2 in parts, with a progress bar. */
export function FileField({ field, value, onUploaded }: { field: Field; value?: string | null; onUploaded: (key: string, size: number) => void }) {
  const { c } = useTheme();
  const input = useRef<HTMLInputElement | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pick = async (file?: File) => {
    if (!file) return;
    setError(null); setProgress(0);
    try {
      const res = await uploadFile(file, keyFor(field.folder!, file.name), setProgress);
      onUploaded(res.key, res.size);
    } catch (e: any) {
      setError(e?.message === 'exists' ? 'এই নামে ফাইল আগে থেকেই আছে।' : 'আপলোড হয়নি। আবার চেষ্টা করুন।');
    } finally {
      setProgress(null);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <View style={{ gap: 8 }}>
      {value ? <T v="meta" tone="muted" numberOfLines={1}>বর্তমান ফাইল: {value.split('/').pop()}</T> : null}
      <input ref={input} type="file" accept={field.accept} style={{ display: 'none' }} onChange={e => pick(e.currentTarget.files?.[0])} />
      <Button kind="secondary" full={false} disabled={progress !== null}
        label={progress !== null ? `আপলোড হচ্ছে… ${bn(Math.round(progress * 100))}%` : value ? 'অন্য ফাইল দিন' : 'ফাইল বেছে নিন'}
        onPress={() => input.current?.click()} />
      {progress !== null ? (
        <View style={{ height: 6, borderRadius: 3, backgroundColor: c.surface2, overflow: 'hidden' }}>
          <View style={{ width: `${Math.round(progress * 100)}%`, height: '100%', backgroundColor: c.primary }} />
        </View>
      ) : null}
      {error ? <T v="meta" style={{ color: c.danger }}>{error}</T> : null}
    </View>
  );
}
