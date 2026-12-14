import { Image, Pressable, View } from 'react-native';
import { Headphones, Play, Video } from '@/components/icons';
import type { Bayan } from '@drmushtaque/shared';
import { cardShadow, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { bnDate, durationBn } from '@/lib/bn';
import { Poster } from './Poster';
import { T } from './T';
import { PressLink } from './PressLink';
import { Atmosphere, Domes, Pill } from './Bento';

export const ytThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

export function BayanCard({ b }: { b: Bayan }) {
  const { c } = useTheme();
  const meta = [b.recordedAt || b.publishedAt ? bnDate(new Date(b.recordedAt ?? b.publishedAt), { weekday: false }) : null, b.place].filter(Boolean).join(' · ');
  return (
    <PressLink href={{ pathname: '/bayan/[id]', params: { id: String(b.id) } }} accessibilityLabel={`বয়ান প্লে করুন: ${b.title}`}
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
          <T v="cardTitle">{b.title}</T>
          {meta ? <T v="meta" tone="muted">{meta}</T> : null}
        </View>
      </PressLink>
  );
}

/**
 * Compact lecture row (Islamic Bento): thumbnail left, title + duration + kind in the middle, play button right.
 * The whole row opens the player. Only real data is shown: no view counts or invented durations.
 */
export function LectureRow({ b, active }: { b: Bayan; active?: boolean }) {
  const { c, fs, isDark } = useTheme();
  const date = b.recordedAt || b.publishedAt ? bnDate(new Date(b.recordedAt ?? b.publishedAt), { weekday: false }) : '';
  const KindIcon = b.kind === 'audio' ? Headphones : Video;
  return (
    <PressLink href={{ pathname: '/bayan/[id]', params: { id: String(b.id) } }} accessibilityLabel={`${b.kind === 'audio' ? 'অডিও' : 'ভিডিও'} বয়ান প্লে করুন: ${b.title}`} scaleTo={0.98}
      style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, paddingRight: 12, borderRadius: radius.lg, backgroundColor: active ? c.primarySoft : c.sageSoft, borderWidth: 1, borderColor: active ? c.primary : isDark ? c.line : c.surface, overflow: 'hidden' }, cardShadow]}>
      <Atmosphere variant="sage" opacity={0.74} />
      <View style={{ width: 88, borderRadius: radius.md, overflow: 'hidden' }}>
        <Poster>
          {b.youtubeId ? <Image source={{ uri: ytThumb(b.youtubeId) }} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" accessibilityIgnoresInvertColors /> : null}
        </Poster>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T v="cardTitle">{b.title}</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <KindIcon color={c.primaryText} size={fs(0.95)} strokeWidth={1.75} />
          <T v="meta" tone="ink2">{b.kind === 'audio' ? 'অডিও বয়ান' : 'ভিডিও বয়ান'}</T>
          {b.durationSec ? <T v="meta" tone="ink2">· {durationBn(b.durationSec)}</T> : null}
        </View>
        {date || b.place ? <T v="meta" tone="muted" numberOfLines={1}>{[date, b.place].filter(Boolean).join(' · ')}</T> : null}
      </View>
      <View aria-hidden style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Play color={c.primaryText} fill={c.primaryText} size={18} style={{ marginLeft: 2 }} />
      </View>
    </PressLink>
  );
}

/** Deep green "featured" card at the top of the বয়ান library: the newest bayan. */
export function FeaturedBayan({ b, label }: { b: Bayan; label: string }) {
  const { c, fs, isDark } = useTheme();
  return (
    <PressLink href={{ pathname: '/bayan/[id]', params: { id: String(b.id) } }} accessibilityLabel={`${label}: ${b.title}`} scaleTo={0.98}
      style={[{ flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, borderRadius: radius.xl, backgroundColor: c.hero, borderWidth: 1, borderColor: isDark ? c.heroDeep : c.surface, minHeight: 100, overflow: 'hidden' }, cardShadow]}>
      <Atmosphere variant="hero" />
      <Domes color={c.onHero} height={48} style={{ left: 0, right: undefined }} />
      <Domes color={c.onHero} height={48} />
      <View aria-hidden style={{ paddingRight: 16, borderRightWidth: 1, borderRightColor: 'rgba(255,255,255,0.35)' }}>
        <Play color={c.onHero} fill={c.onHero} size={fs(2.4)} />
      </View>
      <View style={{ flex: 1, gap: 6 }}>
        <T v="appTitle" numberOfLines={3} style={{ color: c.onHero, fontSize: fs(1.3), lineHeight: fs(1.75) }}>{b.title}</T>
        <View style={{ alignSelf: 'flex-start' }}><Pill label={label} bg="rgba(255,255,255,0.88)" fg={c.hero} /></View>
      </View>
    </PressLink>
  );
}
