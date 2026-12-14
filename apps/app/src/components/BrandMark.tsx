import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';

/** Book within a mihrab for the editorial masthead. */
export function BrandMark({ size = 40 }: { size?: number }) {
  const { c } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <Path d="M5 46V27C5 16 18 15 24 4c6 11 19 12 19 23v19Z" fill={c.primaryText} />
      <Path d="M24 4V1M22.5 2.5h3" stroke={c.primaryText} strokeWidth={1.2} />
      <Path d="M13 38V28q0-5 11-8 11 3 11 8v10Z" fill={c.onPrimary} />
      <Path d="M16 27q4-.9 8 2 4-2.9 8-2v8q-4-.8-8 1.5-4-2.3-8-1.5Zm8 2v7.5" fill="none"
        stroke={c.primaryText} strokeWidth={1.5} strokeLinejoin="round" />
    </Svg>
  );
}
