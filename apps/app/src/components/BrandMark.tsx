import Svg, { G, Path, Rect } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';

/** The site's mark: a gold mihrab with the eight-point star, on deep green. App icons use the same drawing. */
export function BrandMark({ size = 40 }: { size?: number }) {
  const { c } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <Rect width={48} height={48} rx={11} fill={c.posterBg} />
      <G fill="none" stroke={c.posterFg} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
        <Path d="M12 39V22q0-9 12-15 12 6 12 15v17" />
        <Path d="M9 39h30" />
      </G>
      <G fill={c.posterFg}>
        <Rect x={19} y={21} width={10} height={10} />
        <Rect x={19} y={21} width={10} height={10} transform="rotate(45 24 26)" />
      </G>
    </Svg>
  );
}
