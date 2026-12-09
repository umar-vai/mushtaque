import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Star } from './Star';
import { T } from './T';

/** Calm empty state — says what will appear here and when, never a dead end. */
export function Empty({ title, body }: { title: string; body?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: 28, paddingHorizontal: 20, gap: 8, borderWidth: 1, borderColor: c.line, borderRadius: 10, backgroundColor: c.surface }}>
      <Star color={c.gold} size={22} />
      <T v="cardTitle" style={{ textAlign: 'center' }}>{title}</T>
      {body ? <T tone="muted" style={{ textAlign: 'center' }}>{body}</T> : null}
    </View>
  );
}
