import { useState } from 'react';
import { View } from 'react-native';
import { ChevronDown, MapPin } from '@/components/icons';
import { useTheme } from '@/theme/ThemeProvider';
import { DIVISIONS, setPlace, usePlace } from '@/lib/places';
import { syncPrayerReminders } from '@/lib/prayerReminders';
import { Turn } from './Motion';
import { Button, Chip } from './Button';
import { T } from './T';

/** District for prayer times: the current one, with the full list one tap away. */
export function PlacePicker() {
  const { c, fs } = useTheme();
  const place = usePlace();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <MapPin color={c.primaryText} size={fs(1.2)} strokeWidth={1.75} />
        <T v="bodyMedium" style={{ flex: 1 }}>জেলা: {place.name}</T>
        <Button kind="secondary" full={false} label={open ? 'বন্ধ করুন' : 'চেঞ্জ করুন'} accessibilityState={{ expanded: open }}
          icon={<Turn open={open}><ChevronDown color={c.ink} size={fs(1.1)} strokeWidth={1.75} /></Turn>} onPress={() => setOpen(!open)} />
      </View>
      {open ? DIVISIONS.map(d => (
        <View key={d.division} style={{ gap: 8 }}>
          <T v="meta" tone="muted">{d.division} বিভাগ</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {d.places.map(p => <Chip key={p.name} label={p.name} selected={p.name === place.name}
              onPress={() => { setPlace(p).then(() => syncPrayerReminders()); setOpen(false); }} />)}
          </View>
        </View>
      )) : null}
    </View>
  );
}
