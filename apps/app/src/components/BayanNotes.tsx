import { useEffect, useState } from 'react';
import { TextInput, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { load, save } from '@/lib/storage';
import { Button } from './Button';
import { inputSize } from './SearchField';
import { T } from './T';

/** Personal notes are stored per recording on the current device. */
export function BayanNotes({ id }: { id: number }) {
  const { c, fs, f } = useTheme();
  const key = `bayan-note:${id}`;
  const [note, setNote] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'saved' | 'error'>('idle');

  useEffect(() => {
    let mounted = true;
    load<string>(key, '').then(value => { if (mounted) setNote(typeof value === 'string' ? value : ''); });
    return () => { mounted = false; };
  }, [key]);

  return (
    <View style={{ gap: 8 }}>
      <T v="cardTitle" accessibilityRole="header">আমার নোট</T>
      <TextInput accessibilityLabel="বয়ানের নোট" multiline maxLength={6000} editable={note !== null}
        value={note ?? ''} onChangeText={value => { setNote(value); setStatus('idle'); }}
        placeholder="এই বয়ান থেকে যা মনে রাখতে চান" placeholderTextColor={c.muted}
        style={{ minHeight: 100, textAlignVertical: 'top', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: c.line2, backgroundColor: c.surface, color: c.ink, fontFamily: f.body, fontSize: inputSize(fs(1)) }} />
      <Button label="নোট সেভ করুন" disabled={note === null} onPress={async () => {
        if (note === null) return;
        setStatus(await save(key, note) ? 'saved' : 'error');
      }} />
      <T v="meta" tone="muted" accessibilityLiveRegion="polite">{status === 'saved' ? 'নোট সেভ হয়েছে' : status === 'error' ? 'নোট সেভ করা যায়নি। আবার চেষ্টা করুন।' : 'নোট এই ডিভাইসে থাকবে।'}</T>
    </View>
  );
}
