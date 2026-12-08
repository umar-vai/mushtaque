import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { useApi, type ArticleListItem } from '@/lib/api';
import { bnDate } from '@/lib/bn';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { T } from '@/components/T';
import { PressLink } from '@/components/PressLink';

export default function Articles() {
  const { c } = useTheme();
  const { data } = useApi<{ items: ArticleListItem[] }>('/articles');
  return (
    <Screen header={<AppBar title="প্রবন্ধ" back />}>
      {(data?.items ?? []).map(a => (
        <PressLink key={a.slug} href={{ pathname: '/articles/[slug]', params: { slug: a.slug } }} style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: c.line, gap: 4 }}>
            <T v="cardTitle">{a.title}</T>
            <T v="meta" tone="muted">{bnDate(new Date(a.publishedAt), { weekday: false, year: true })}</T>
          </PressLink>
      ))}
      <View style={{ height: 8 }} />
    </Screen>
  );
}
