import { View, type PressableProps } from 'react-native';
import type { ReactNode } from 'react';
import { cardShadow, minTapTarget, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { Atmosphere } from './Bento';
import { T } from './T';
import { Tap } from './Motion';

type Props = PressableProps & { label: string; icon?: ReactNode; kind?: 'primary' | 'secondary'; full?: boolean };

export function Button({ label, icon, kind = 'primary', full = true, style, ...rest }: Props) {
  const { c } = useTheme();
  const primary = kind === 'primary';
  return (
    <Tap
      accessibilityRole="button"
      {...rest}
      style={state => [
        {
          minHeight: 52, minWidth: minTapTarget, borderRadius: radius.lg, paddingHorizontal: 14,
          flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
          backgroundColor: primary ? c.primary : c.sageSoft,
          borderWidth: primary ? 0 : 1, borderColor: c.line2,
          opacity: state.pressed ? 0.88 : 1,
          alignSelf: full ? 'stretch' : 'auto', flex: full && !primary ? 1 : undefined,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {icon ? <View>{icon}</View> : null}
      <T v="bodyMedium" style={{ flexShrink: 1 }} tone={primary ? 'onPrimary' : 'ink'}>{label}</T>
    </Tap>
  );
}

export function Chip({ label, selected, onPress, icon }: { label: string; selected?: boolean; onPress?: () => void; icon?: ReactNode }) {
  const { c } = useTheme();
  return (
    <Tap
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-pressed={selected}
      onPress={onPress}
      style={[{
        overflow: 'hidden', minHeight: minTapTarget, minWidth: 56, paddingHorizontal: icon ? 8 : 14, borderRadius: radius.full, flexDirection: 'row', gap: 6, justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: selected ? c.primary : c.line, backgroundColor: selected ? c.primary : c.sageSoft,
      }, !!icon && cardShadow]}
    >
      {icon ? <Atmosphere variant={selected ? 'hero' : 'sage'} /> : null}
      {icon ? <View>{icon}</View> : null}
      <T v="bodyMedium" style={{ flexShrink: 1, color: selected ? c.onPrimary : c.ink }}>{label}</T>
    </Tap>
  );
}
