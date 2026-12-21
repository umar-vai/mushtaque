import { View } from 'react-native';
import { useApi, type PageResponse } from '@/lib/api';
import type { Dua } from '@drmushtaque/shared';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { Html } from '@/components/Html';
import { SectionTitle } from '@/components/Ornament';
import { T } from '@/components/T';
import { Enter } from '@/components/Motion';
import { OfflineNote } from '@/components/OfflineNote';

/** Structured duas (admin-managed) first; falls back to the migrated "দোয়া-দূরূদ" page content. */
export default function Duas() {
  const { c } = useTheme();
  const duas = useApi<{ items: Dua[] }>('/duas');
  const page = useApi<PageResponse>(`/pages/${encodeURIComponent('দোয়া-দূরূদ')}`);
  const items = duas.data?.items ?? [];
  return (
    <Screen header={<AppBar title="দোয়া-দূরূদ" back />}>
      <OfflineNote show={(duas.offline || page.offline) && (!!items.length || !!page.data)} />
      {items.map((d, i) => (
        <View key={d.id}>
          <SectionTitle first={i === 0}>{d.title}</SectionTitle>
          <Enter index={i} style={{ backgroundColor: c.paper, borderWidth: 1, borderColor: c.line, borderRadius: 20, padding: 20, gap: 10 }}>
            <T v="arabic">{d.arabic}</T>
            {d.transliteration ? <T tone="ink2">{d.transliteration}</T> : null}
            <T>{d.meaning}</T>
            {d.source ? <T v="label" tone="muted">— {d.source}</T> : null}
          </Enter>
        </View>
      ))}
      {!items.length && page.data ? <Html html={page.data.body} /> : null}
    </Screen>
  );
}
