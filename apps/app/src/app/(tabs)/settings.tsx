import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { Chip } from '@/components/Button';
import { SectionTitle } from '@/components/Ornament';
import { TextSizeControl } from '@/components/TextSizeControl';
import { T } from '@/components/T';

export default function Settings() {
  const { schemePref, setSchemePref } = useTheme();
  return (
    <Screen header={<AppBar title="সেটিংস" back />}>
      <SectionTitle first>লেখার আকার</SectionTitle>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <TextSizeControl />
        <T tone="ink2" style={{ flex: 1 }}>নমুনা লেখা: সকল আমল নিয়তের উপর নির্ভরশীল।</T>
      </View>
      <SectionTitle>রং</SectionTitle>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        <Chip label="ফোনের মতো" selected={schemePref === 'system'} onPress={() => setSchemePref('system')} />
        <Chip label="দিনের রং" selected={schemePref === 'light'} onPress={() => setSchemePref('light')} />
        <Chip label="রাতের রং" selected={schemePref === 'dark'} onPress={() => setSchemePref('dark')} />
      </View>
    </Screen>
  );
}
