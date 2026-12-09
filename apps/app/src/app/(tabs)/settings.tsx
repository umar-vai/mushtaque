import { useEffect, useState } from 'react';
import { View } from 'react-native';
import type { ReminderMode } from '@/lib/prayer';
import { getReminderMode, remindersSupported, setReminderMode } from '@/lib/prayerReminders';
import { useTheme } from '@/theme/ThemeProvider';
import { Screen } from '@/components/Screen';
import { AppBar } from '@/components/AppBar';
import { Chip } from '@/components/Button';
import { Card } from '@/components/Card';
import { SectionTitle } from '@/components/Ornament';
import { SizeSlider } from '@/components/SizeSlider';
import { FontPicker } from '@/components/FontPicker';
import { PlacePicker } from '@/components/PlacePicker';
import { ThemePicker } from '@/components/ThemePicker';
import { InstallApp } from '@/components/InstallApp';
import { EFFECTS } from '@/lib/effects';
import { T } from '@/components/T';
import { bn } from '@/lib/bn';

export default function Settings() {
  const { c, scale, effect, setEffect } = useTheme();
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
      <SectionTitle first>ফন্ট সাইজ</SectionTitle>
      <Card>
        <T>নমুনা লেখা: সকল আমল নিয়তের উপর নির্ভরশীল।</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <T v="label" tone="muted">ছোট</T>
          <View style={{ flex: 1 }}><SizeSlider /></View>
          <T v="cardTitle" tone="muted">বড়</T>
        </View>
        <T v="meta" tone="muted" style={{ textAlign: 'center' }}>{bn(Math.round(scale * 100))}%</T>
      </Card>

      <SectionTitle>বাংলা ফন্ট</SectionTitle>
      <FontPicker />

      <SectionTitle>থিম</SectionTitle>
      <ThemePicker />

      <SectionTitle>ব্যাকগ্রাউন্ড ইফেক্ট</SectionTitle>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {EFFECTS.map(e => <Chip key={e.id} label={e.name} selected={effect === e.id} onPress={() => setEffect(e.id)} />)}
      </View>
      <T v="meta" tone="muted" style={{ marginTop: 8 }}>পড়ার সময় মনোযোগে সমস্যা হলে বা ব্যাটারি বাঁচাতে অফ রাখুন।</T>

      <InstallApp />

      <SectionTitle>নামাজের সময়</SectionTitle>
      <Card>
        <PlacePicker />
        {remindersSupported ? (
          <>
            <T v="bodyMedium">রিমাইন্ডার</T>
            <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <Chip label="অফ" selected={mode === 'off'} onPress={() => choose('off')} />
              <Chip label="সময় হলে" selected={mode === 'atTime'} onPress={() => choose('atTime')} />
              <Chip label="১০ মিনিট আগে" selected={mode === 'before10'} onPress={() => choose('before10')} />
            </View>
            {denied ? <T v="meta" style={{ color: c.danger }}>ফোনে নোটিফিকেশন পারমিশন বন্ধ আছে। ফোনের সেটিংস → অ্যাপ → ড. মুশতাক আহমদ → নোটিফিকেশন অন করুন।</T> : null}
          </>
        ) : null}
        <T v="meta" tone="muted">হানাফি মাযহাব অনুযায়ী হিসাব করা।</T>
      </Card>
    </Screen>
  );
}
