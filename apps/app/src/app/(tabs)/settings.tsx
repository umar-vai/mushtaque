import { useEffect, useState } from 'react';
import { View } from 'react-native';
import type { ReminderMode } from '@/lib/prayer';
import { getReminderMode, remindersSupported, setReminderMode } from '@/lib/prayerReminders';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { Chip } from '@/components/Button';
import { SectionTitle } from '@/components/Ornament';
import { TextSizeControl } from '@/components/TextSizeControl';
import { T } from '@/components/T';

export default function Settings() {
  const { schemePref, setSchemePref, c } = useTheme();
  const [mode, setMode] = useState<ReminderMode | null>(null);
  const [denied, setDenied] = useState(false);
  useEffect(() => { getReminderMode().then(setMode); }, []);
  const choose = async (m: ReminderMode) => {
    const prev = mode;
    setMode(m); setDenied(false);
    if (!(await setReminderMode(m))) { setMode(prev); setDenied(true); }
  };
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
      {remindersSupported ? (
        <>
          <SectionTitle>নামাজের সময় মনে করানো</SectionTitle>
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Chip label="বন্ধ" selected={mode === 'off'} onPress={() => choose('off')} />
            <Chip label="সময় হলে" selected={mode === 'atTime'} onPress={() => choose('atTime')} />
            <Chip label="১০ মিনিট আগে" selected={mode === 'before10'} onPress={() => choose('before10')} />
          </View>
          <T v="meta" tone="muted" style={{ marginTop: 8 }}>ঢাকার সময় অনুযায়ী (হানাফি)। ইন্টারনেট ছাড়াও কাজ করে।</T>
          {denied ? <T v="meta" style={{ color: c.danger, marginTop: 4 }}>ফোনে নোটিফিকেশনের অনুমতি বন্ধ আছে। ফোনের সেটিংস → অ্যাপ → ড. মুশতাক আহমদ → নোটিফিকেশন চালু করুন।</T> : null}
        </>
      ) : null}
    </Screen>
  );
}
