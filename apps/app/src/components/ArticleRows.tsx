import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import type { ArticleListItem } from '@/lib/api';
import { bnDate } from '@/lib/bn';
import { ChevronRight } from './icons';
import { T } from './T';
import { PressLink } from './PressLink';
import { Enter } from './Motion';

export function ArticleRows({ items }: { items: ArticleListItem[] }) {
  const { c, fs } = useTheme();
  return items.map((a, i) => (
    <Enter key={a.slug} index={i}>
      <PressLink href={{ pathname: '/articles/[slug]', params: { slug: a.slug } }} style={{ paddingVertical: 14, minHeight: 64, borderBottomWidth: 1, borderBottomColor: c.line, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, gap: 4 }}>
          <T v="cardTitle">{a.title}</T>
          <T v="meta" tone="muted">{bnDate(new Date(a.publishedAt), { weekday: false, year: true })}</T>
        </View>
        <ChevronRight color={c.muted} size={fs(1.2)} strokeWidth={1.75} />
      </PressLink>
    </Enter>
  ));
}
