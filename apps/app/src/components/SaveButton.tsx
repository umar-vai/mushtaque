import { View } from 'react-native';
import { Bookmark, BookmarkCheck } from 'lucide-react-native';
import type { BookmarkItem } from '@drmushtaque/shared';
import { useTheme } from '@/theme/ThemeProvider';
import { useBookmarks } from '@/lib/bookmarks';
import { Button } from './Button';

export function SaveButton({ kind, refId, title }: { kind: BookmarkItem['kind']; refId: string; title: string }) {
  const { c, fs } = useTheme();
  const { isSaved, toggle } = useBookmarks();
  const saved = isSaved(kind, refId);
  const Icon = saved ? BookmarkCheck : Bookmark;
  return (
    <View style={{ flexDirection: 'row' }}>
      <Button kind="secondary" label={saved ? 'সংরক্ষিত আছে' : 'সংরক্ষণ করে রাখুন'} accessibilityState={{ selected: saved }}
        icon={<Icon color={saved ? c.primaryText : c.ink} size={fs(1.2)} strokeWidth={1.75} />} onPress={() => toggle(kind, refId, title)} />
    </View>
  );
}
