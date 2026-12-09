import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Check } from '@/components/icons';
import { radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { FONT_CHOICES, loadFontChoice } from '@/theme/fontChoices';
import { Tap } from './Motion';
import { T } from './T';

/** Each font is listed by name, written in that font, with a sample line. */
export function FontPicker() {
  const { c, fs, font, setFont } = useTheme();
  const [ready, setReady] = useState<Record<string, boolean>>({});
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    for (const f of FONT_CHOICES) loadFontChoice(f.id).then(() => { if (live) setReady(r => ({ ...r, [f.id]: true })); }).catch(() => {});
    return () => { live = false; };
  }, []);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="বাংলা ফন্ট" style={{ gap: 8 }}>
      {FONT_CHOICES.map(choice => {
        const on = choice.id === font;
        const family = (key: 'body' | 'bodySemibold') => (ready[choice.id] ? { fontFamily: choice.families[key] } : null);
        return (
          <Tap key={choice.id} scaleTo={0.99} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={choice.name}
            onPress={() => { setFailed(false); setFont(choice.id).catch(() => setFailed(true)); }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.md, borderWidth: on ? 2 : 1, borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primarySoft : c.surface }}>
            <View style={{ flex: 1 }}>
              <T v="bodyMedium" style={family('bodySemibold')}>{choice.name}</T>
              <T v="meta" tone="ink2" style={family('body')}>সকল আমল নিয়তের উপর নির্ভরশীল।</T>
            </View>
            {on ? <Check color={c.primaryText} size={fs(1.3)} strokeWidth={2} /> : null}
          </Tap>
        );
      })}
      {failed ? <T v="meta" style={{ color: c.danger }}>ফন্টটি ডাউনলোড হয়নি। ইন্টারনেট চেক করে আবার চেষ্টা করুন।</T> : null}
    </View>
  );
}
