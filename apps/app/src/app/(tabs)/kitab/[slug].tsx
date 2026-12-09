import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { BookOpen, CheckCircle2, Trash2, X } from 'lucide-react-native';
import { radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { fileUrl, useApi, type BooksResponse } from '@/lib/api';
import { markRead } from '@/lib/reading';
import { bn } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { BookCover } from '@/components/BookCover';
import { Button } from '@/components/Button';
import { Frame } from '@/components/Frame';
import { Empty } from '@/components/Empty';
import { T } from '@/components/T';
import { PdfView, pdfInline } from '@/components/PdfView';
import { Enter } from '@/components/Motion';
import { SaveButton } from '@/components/SaveButton';
import { cancelDownload, openBook, removeBook, useOfflineBooks } from '@/lib/offlineBooks';

export default function Reader() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { c, fs } = useTheme();
  const { data } = useApi<BooksResponse>('/books');
  const book = data?.items.find(b => b.slug === slug);
  const offline = useOfflineBooks();
  const [failed, setFailed] = useState(false);
  useEffect(() => { if (book) markRead({ slug: book.slug, title: book.title }); }, [book?.slug]);

  if (!data) return <Screen header={<AppBar title="কিতাব" back />}><T tone="muted">লোড হচ্ছে…</T></Screen>;
  if (!book) return <Screen header={<AppBar title="কিতাব" back />}><Empty title="কিতাবটি পাওয়া যায়নি" /></Screen>;
  const url = fileUrl(book.fileKey);
  const size = book.sizeBytes ? `${bn((book.sizeBytes / 1e6).toFixed(1))} এমবি` : '';

  if (pdfInline) {
    return (
      <Screen maxWidth={1100} scroll={false} header={<AppBar title={book.title} subtitle={['পিডিএফ', size].filter(Boolean).join(' · ')} back />}>
        <View style={{ flex: 1, paddingBottom: 16, gap: 12 }}>
          <SaveButton kind="book" refId={book.slug} title={book.title} />
          <Frame style={{ flex: 1, overflow: 'hidden' }}><PdfView url={url} title={book.title} /></Frame>
        </View>
      </Screen>
    );
  }
  // Phone: download once (progress shown), then open in the phone's PDF viewer; works offline afterwards.
  const saved = !!offline.saved[book.slug];
  const progress = offline.progress[book.slug];
  const downloading = progress !== undefined;
  const read = async () => { setFailed(false); if (!(await openBook(book, url))) setFailed(true); };
  return (
    <Screen header={<AppBar title={book.title} subtitle={size} back />}>
      <View style={{ alignItems: 'center', marginVertical: 24 }}><BookCover title={book.title} width={180} /></View>
      <T v="section" style={{ textAlign: 'center' }}>{book.title}</T>
      {book.author ? <T tone="muted" style={{ textAlign: 'center' }}>{book.author}</T> : null}
      <View style={{ gap: 12, marginTop: 24 }}>
        <SaveButton kind="book" refId={book.slug} title={book.title} />
        {downloading ? (
          <Enter variant="fade" style={{ gap: 10 }}>
            <T v="bodyMedium">কিতাবটি ফোনে নামানো হচ্ছে… {bn(Math.round(progress * 100))}%</T>
            <View style={{ height: 10, borderRadius: radius.full, backgroundColor: c.surface2, overflow: 'hidden' }}>
              <View style={{ height: 10, width: `${Math.max(3, progress * 100)}%`, backgroundColor: c.primary, borderRadius: radius.full }} />
            </View>
            <Button kind="secondary" label="থামান" icon={<X color={c.ink} size={fs(1.2)} strokeWidth={1.75} />} onPress={() => cancelDownload(book.slug)} />
          </Enter>
        ) : (
          <Button label="কিতাবটি পড়ুন" icon={<BookOpen color={c.onPrimary} size={fs(1.2)} strokeWidth={1.75} />} onPress={read} />
        )}
        {saved && !downloading ? (
          <Enter variant="rise" style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 color={c.primaryText} size={fs(1.1)} strokeWidth={1.75} />
              <T v="meta" tone="primary">ফোনে রাখা আছে · ইন্টারনেট ছাড়াই পড়া যাবে</T>
            </View>
            <Button kind="secondary" label="ফোন থেকে মুছে জায়গা খালি করুন" icon={<Trash2 color={c.ink} size={fs(1.2)} strokeWidth={1.75} />} onPress={() => removeBook(book.slug)} />
          </Enter>
        ) : null}
        {!saved && !downloading ? <T v="meta" tone="muted" style={{ textAlign: 'center' }}>প্রথমবার কিতাবটি ফোনে নামানো হবে{size ? ` (${size})` : ''}। এরপর ইন্টারনেট ছাড়াই পড়া যাবে।</T> : null}
        {failed ? <T v="meta" style={{ color: c.danger, textAlign: 'center' }}>কিতাবটি খোলা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</T> : null}
      </View>
    </Screen>
  );
}
