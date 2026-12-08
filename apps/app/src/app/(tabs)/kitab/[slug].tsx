import { useEffect } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { BookOpen, Download } from 'lucide-react-native';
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

export default function Reader() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { c, fs } = useTheme();
  const { data } = useApi<BooksResponse>('/books');
  const book = data?.items.find(b => b.slug === slug);
  useEffect(() => { if (book) markRead({ slug: book.slug, title: book.title }); }, [book?.slug]);

  if (!data) return <Screen header={<AppBar title="কিতাব" back />}><T tone="muted">লোড হচ্ছে…</T></Screen>;
  if (!book) return <Screen header={<AppBar title="কিতাব" back />}><Empty title="কিতাবটি পাওয়া যায়নি" /></Screen>;
  const url = fileUrl(book.fileKey);
  const size = book.sizeBytes ? `${bn((book.sizeBytes / 1e6).toFixed(1))} এমবি` : '';

  if (pdfInline) {
    return (
      <Screen maxWidth={1100} scroll={false} header={<AppBar title={book.title} subtitle={['পিডিএফ', size].filter(Boolean).join(' · ')} back />}>
        <View style={{ flex: 1, paddingBottom: 16 }}>
          <Frame style={{ flex: 1, overflow: 'hidden' }}><PdfView url={url} title={book.title} /></Frame>
        </View>
      </Screen>
    );
  }
  return (
    <Screen header={<AppBar title={book.title} subtitle={size} back />}>
      <View style={{ alignItems: 'center', marginVertical: 24 }}><BookCover title={book.title} width={180} /></View>
      <T v="section" style={{ textAlign: 'center' }}>{book.title}</T>
      {book.author ? <T tone="muted" style={{ textAlign: 'center' }}>{book.author}</T> : null}
      <View style={{ gap: 12, marginTop: 24 }}>
        <Button label="কিতাবটি পড়ুন" icon={<BookOpen color={c.onPrimary} size={fs(1.2)} strokeWidth={1.75} />} onPress={() => WebBrowser.openBrowserAsync(url)} />
        <Button kind="secondary" label="ডাউনলোড (শীঘ্রই অফলাইনে পড়া যাবে)" icon={<Download color={c.ink} size={fs(1.2)} strokeWidth={1.75} />} disabled />
      </View>
    </Screen>
  );
}
