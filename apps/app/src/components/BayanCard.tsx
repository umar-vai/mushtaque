import { Image, Pressable, View } from 'react-native';
import { Link } from 'expo-router';
import { Play } from 'lucide-react-native';
import type { Bayan } from '@drmushtaque/shared';
import { radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { bnDate, durationBn } from '@/lib/bn';
import { Poster } from './Poster';
import { T } from './T';

export const ytThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

export function BayanCard({ b }: { b: Bayan }) {
  const { c } = useTheme();
  const meta = [b.recordedAt || b.publishedAt ? bnDate(new Date(b.recordedAt ?? b.publishedAt), { weekday: false }) : null, b.place].filter(Boolean).join(' · ');
  return (
    <Link href={{ pathname: '/bayan/[id]', params: { id: String(b.id) } }} asChild>
      <Pressable accessibilityRole="link" accessibilityLabel={`বয়ান চালান: ${b.title}`}
        style={({ pressed }) => ({ borderRadius: radius.md, overflow: 'hidden', backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, opacity: pressed ? 0.92 : 1 })}>
        <Poster>
          {b.youtubeId ? <Image source={{ uri: ytThumb(b.youtubeId) }} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" accessibilityIgnoresInvertColors /> : null}
          <View style={{ position: 'absolute', left: '50%', top: '50%', width: 64, height: 64, marginLeft: -32, marginTop: -32, borderRadius: 32, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Play color={c.ink} fill={c.ink} size={28} style={{ marginLeft: 3 }} />
          </View>
          {b.durationSec ? (
            <View style={{ position: 'absolute', right: 10, bottom: 10, backgroundColor: 'rgba(0,0,0,0.72)', paddingHorizontal: 8, borderRadius: 6 }}>
              <T v="label" style={{ color: '#fff' }}>{durationBn(b.durationSec)}</T>
            </View>
          ) : null}
        </Poster>
        <View style={{ padding: 16, paddingTop: 12, gap: 4 }}>
          <T v="cardTitle" numberOfLines={2}>{b.title}</T>
          {meta ? <T v="meta" tone="muted">{meta}</T> : null}
        </View>
      </Pressable>
    </Link>
  );
}
