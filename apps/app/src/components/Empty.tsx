import { View } from 'react-native';
import { radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { Star } from './Star';
import { T } from './T';

/** Calm empty state — says what will appear here and when, never a dead end. */
export function Empty({ title, body }: { title: string; body?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: 28, paddingHorizontal: 20, gap: 8, borderWidth: 1, borderColor: c.line, borderRadius: radius.lg, backgroundColor: c.sageSoft }}>
      <Star color={c.primaryText} size={22} />
      <T v="cardTitle" style={{ textAlign: 'center' }}>{title}</T>
      {body ? <T tone="muted" style={{ textAlign: 'center', maxWidth: 420 }}>{body}</T> : null}
    </View>
  );
}
