import { useState, type ReactNode } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { radius } from '@drmushtaque/ui';
import { Search } from '@/components/icons';
import { useTheme } from '@/theme/ThemeProvider';

/** iOS Safari zooms the whole page into an input under 16px, so inputs never go below it at the smallest text size. */
export const inputSize = (size: number) => Math.max(16, size);

/** The one search box of the site. The border shows focus, because the input's own outline is hidden. */
export function SearchField({ label, right, ...rest }: TextInputProps & { label: string; right?: ReactNode }) {
  const { c, fs, f } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 54, borderWidth: 2, borderColor: focused ? c.primary : c.line, borderRadius: radius.full, paddingLeft: 16, paddingRight: right ? 3 : 16, backgroundColor: c.surface }}>
      <Search color={focused ? c.primaryText : c.muted} size={fs(1.2)} strokeWidth={2} />
      <TextInput {...rest} accessibilityLabel={label} placeholderTextColor={c.muted} returnKeyType="search" autoCorrect={false}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{ flex: 1, minWidth: 0, fontFamily: f.body, fontSize: inputSize(fs(1)), color: c.ink, minHeight: 50, outlineStyle: 'none' } as never} />
      {right}
    </View>
  );
}
