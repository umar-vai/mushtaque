import { View } from 'react-native';
import { clothColors, fonts, monoCloth } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { Star } from './Star';
import { Text } from 'react-native';

const hash = (s: string) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

/** Cloth-bound cover with tooled gold borders, generated from the title (no cover image needed). */
export function BookCover({ title, width = 100 }: { title: string; width?: number }) {
  const { c, mono } = useTheme();
  const cloths = mono ? monoCloth : clothColors;
  const cloth = cloths[hash(title) % cloths.length];
  const size = Math.max(10, Math.round(width * 0.12));
  return (
    <View aria-hidden
      style={{ width, aspectRatio: 3 / 4.2, backgroundColor: cloth, borderTopLeftRadius: 3, borderBottomLeftRadius: 3, borderTopRightRadius: 6, borderBottomRightRadius: 6,
        shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 3, shadowOffset: { width: 0, height: 2 }, elevation: 2, overflow: 'hidden' }}>
      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, backgroundColor: 'rgba(0,0,0,0.22)' }} />
      <View style={{ position: 'absolute', left: 8, right: 6, top: 6, bottom: 6, borderWidth: 1, borderColor: mono ? 'rgba(255,255,255,0.7)' : 'rgba(235,217,168,0.7)' }} />
      <View style={{ position: 'absolute', left: 11, right: 9, top: 9, bottom: 9, borderWidth: 1, borderColor: mono ? 'rgba(255,255,255,0.45)' : 'rgba(235,217,168,0.45)' }} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: '16%', paddingVertical: '14%', gap: 6 }}>
        <Star size={size + 4} color={c.coverInk} />
        <Text numberOfLines={4} style={{ fontFamily: fonts.heading, color: c.coverInk, fontSize: size, lineHeight: size * 1.3, textAlign: 'center' }}>{title}</Text>
      </View>
    </View>
  );
}
