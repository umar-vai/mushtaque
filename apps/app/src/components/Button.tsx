import { View, type PressableProps } from 'react-native';
import type { ReactNode } from 'react';
import { minTapTarget, radius } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { T } from './T';
import { Tap } from './Motion';

type Props = PressableProps & { label: string; icon?: ReactNode; kind?: 'primary' | 'secondary'; full?: boolean;
  /** Icon above a small label, for three buttons side by side on a phone. */
  compact?: boolean };

export function Button({ label, icon, kind = 'primary', full = true, compact, style, ...rest }: Props) {
  const { c } = useTheme();
  const primary = kind === 'primary';
  return (
    <Tap
      accessibilityRole="button"
      {...rest}
      style={state => [
        {
          minHeight: 52, minWidth: minTapTarget, borderRadius: radius.lg, paddingHorizontal: compact ? 6 : 14, paddingVertical: compact ? 8 : 0,
          flexDirection: compact ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: compact ? 4 : 8,
          backgroundColor: primary ? c.primary : c.sageSoft,
          borderWidth: primary ? 0 : 1, borderColor: c.line2,
          opacity: rest.disabled ? 0.5 : 1,
          alignSelf: full ? 'stretch' : 'auto', flex: full && !primary ? 1 : undefined,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {icon ? <View>{icon}</View> : null}
      <T v={compact ? 'label' : 'bodyMedium'} style={{ flexShrink: 1, textAlign: 'center' }} tone={primary ? 'onPrimary' : 'ink'}>{label}</T>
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
      style={{
        minHeight: minTapTarget, minWidth: 56, paddingHorizontal: icon ? 8 : 14, borderRadius: radius.full, flexDirection: 'row', gap: 6, justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: selected ? c.primary : c.line, backgroundColor: selected ? c.primary : c.sageSoft,
      }}
    >
      {icon ? <View>{icon}</View> : null}
      <T v="bodyMedium" style={{ flexShrink: 1, color: selected ? c.onPrimary : c.ink }}>{label}</T>
    </Tap>
  );
}
