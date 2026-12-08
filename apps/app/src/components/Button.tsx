import { Pressable, View, type PressableProps } from 'react-native';
import type { ReactNode } from 'react';
import { minTapTarget, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { T } from './T';

type Props = PressableProps & { label: string; icon?: ReactNode; kind?: 'primary' | 'secondary'; full?: boolean };

export function Button({ label, icon, kind = 'primary', full = true, style, ...rest }: Props) {
  const { c } = useTheme();
  const primary = kind === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      style={state => [
        {
          minHeight: 52, minWidth: minTapTarget, borderRadius: radius.md, paddingHorizontal: 16,
          flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
          backgroundColor: primary ? c.primary : 'transparent',
          borderWidth: primary ? 0 : 1, borderColor: c.line2,
          opacity: state.pressed ? 0.85 : 1, transform: [{ scale: state.pressed ? 0.98 : 1 }],
          alignSelf: full ? 'stretch' : 'auto', flex: full && !primary ? 1 : undefined,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {icon ? <View>{icon}</View> : null}
      <T v="bodyMedium" tone={primary ? 'onPrimary' : 'ink'}>{label}</T>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        minHeight: minTapTarget, minWidth: 56, paddingHorizontal: 14, borderRadius: radius.lg, justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: selected ? c.ink : c.line2, backgroundColor: selected ? c.ink : 'transparent',
      }}
    >
      <T v="body" style={{ color: selected ? c.bg : c.ink }}>{label}</T>
    </Pressable>
  );
}
