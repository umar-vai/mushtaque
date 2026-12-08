import { Pressable, View } from 'react-native';
import { Link } from 'expo-router';
import { useTheme } from '@/theme/ThemeProvider';
import { useApi, type ArticleListItem } from '@/lib/api';
import { bnDate } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { T } from '@/components/T';

export default function Articles() {
  const { c } = useTheme();
  const { data } = useApi<{ items: ArticleListItem[] }>('/articles');
  return (
    <Screen header={<AppBar title="প্রবন্ধ" back />}>
      {(data?.items ?? []).map(a => (
        <Link key={a.slug} href={{ pathname: '/articles/[slug]', params: { slug: a.slug } }} asChild>
          <Pressable accessibilityRole="link" style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: c.line, gap: 4 }}>
            <T v="cardTitle">{a.title}</T>
            <T v="meta" tone="muted">{bnDate(new Date(a.publishedAt), { weekday: false, year: true })}</T>
          </Pressable>
        </Link>
      ))}
      <View style={{ height: 8 }} />
    </Screen>
  );
}
