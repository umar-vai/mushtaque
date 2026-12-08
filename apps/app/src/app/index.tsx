import { ScrollView, Text, View, useColorScheme } from 'react-native';
import { colors, fontSize, space } from '@drmushtaque/ui';

/** Placeholder home — real screens are built after the design direction is chosen. */
export default function Home() {
  const c = colors[useColorScheme() === 'dark' ? 'dark' : 'light'];
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={{ padding: space[6], gap: space[4] }}>
      <Text style={{ fontSize: fontSize['2xl'], color: c.primary, fontWeight: '700' }}>ড. মুশতাক আহমদ</Text>
      <Text style={{ fontSize: fontSize.base, color: c.ink, lineHeight: fontSize.base * 1.6 }}>
        নতুন ওয়েবসাইট ও অ্যাপ তৈরির কাজ চলছে।
      </Text>
      <View style={{ height: 1, backgroundColor: c.border }} />
      <Text style={{ fontSize: fontSize.sm, color: c.inkMuted }}>বয়ান · কিতাব · আমল · দোয়া</Text>
    </ScrollView>
  );
}
