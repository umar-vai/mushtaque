import { View, useColorScheme } from 'react-native';
import { palettes, radius, schemeNames, type ColorScheme } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { Check } from '@/components/icons';
import { Tap } from './Motion';
import { T } from './T';

/** Each theme is shown as a small page in its own colours, with its name. */
export function ThemePicker() {
  const { c, fs, schemePref, setSchemePref } = useTheme();
  const system = useColorScheme() === 'dark' ? 'dark' : 'light';
  const options = [{ id: 'system' as const, name: 'অটো', look: system as ColorScheme },
    ...(Object.keys(schemeNames) as ColorScheme[]).map(id => ({ id, name: schemeNames[id], look: id }))];
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="থিম" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {options.map(o => {
        const on = schemePref === o.id;
        const p = palettes[o.look];
        return (
          <Tap key={o.id} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={o.name} onPress={() => setSchemePref(o.id)}
            style={{ flexBasis: '30%', flexGrow: 1, maxWidth: '32%', borderRadius: radius.md, borderWidth: 2, borderColor: on ? c.primary : c.line, overflow: 'hidden', backgroundColor: c.surface }}>
            <View style={{ backgroundColor: p.bg, padding: 12, gap: 6, borderBottomWidth: 1, borderBottomColor: c.line }}>
              <View style={{ height: 5, width: '65%', borderRadius: 3, backgroundColor: p.ink }} />
              <View style={{ height: 5, width: '90%', borderRadius: 3, backgroundColor: p.muted }} />
              <View style={{ height: 12, width: '45%', borderRadius: 4, backgroundColor: p.primary }} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 48, paddingHorizontal: 6 }}>
              {on ? <Check color={c.primaryText} size={fs(1)} strokeWidth={2} /> : null}
              <T v="label" style={{ textAlign: 'center', flexShrink: 1 }}>{o.name}</T>
            </View>
          </Tap>
        );
      })}
    </View>
  );
}
