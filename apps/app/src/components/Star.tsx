import Svg, { Rect } from 'react-native-svg';

/** The Manuscript signature: an eight-point star (two overlapping squares). Section headings only. */
export function Star({ size = 16, color, fill = 'none' }: { size?: number; color: string; fill?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Rect x={6} y={6} width={12} height={12} stroke={color} strokeWidth={1.75} fill={fill} />
      <Rect x={6} y={6} width={12} height={12} stroke={color} strokeWidth={1.75} fill={fill} transform="rotate(45 12 12)" />
    </Svg>
  );
}
