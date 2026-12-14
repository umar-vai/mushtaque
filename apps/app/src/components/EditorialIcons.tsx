import Svg, { Circle, G, Path } from 'react-native-svg';
import type { LucideProps } from 'lucide-react-native';

/** Original line icons for the Bengali editorial navigation. */
export function PrayerBeads({ color, size = 24, style }: LucideProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" style={style} aria-hidden>
      <G fill={color}>
        {Array.from({ length: 13 }, (_, i) => {
          const angle = 2 * Math.PI * i / 13 + Math.PI / 2;
          return <Circle key={i} cx={14 + 8.5 * Math.cos(angle)} cy={10 + 8 * Math.sin(angle)} r={1.65} />;
        })}
      </G>
      <Path d="M14 18v4m0 0-3 4m3-4v5m0-5 3 4" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

export function OpenQuran({ color, size = 24, style }: LucideProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" style={style} aria-hidden>
      <Path d="M14 11Q8 6 3 5L1 14l13 7 13-7-2-9q-6 1-11 6Zm0 0v7M3 13l11 5 11-5M10 20l-5 6m13-6 5 6"
        fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function MosqueIcon({ color, size = 24, style }: LucideProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" style={style} aria-hidden>
      <Path d="M2 25h24M10 25v-4q0-2 4-5 4 3 4 5v4M7 25V15c0-4 5-4 7-9 2 5 7 5 7 9v10M2 25V15q0-2 2.5-4Q7 13 7 15m14 0q0-2 2.5-4 2.5 2 2.5 4v10M14 6V4"
        fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M16.7 1.3a2.3 2.3 0 1 1-2.8-1 1.7 1.7 0 0 0 2.8 1Z" fill={color} />
    </Svg>
  );
}

export function DuaHands({ color, size = 24, style }: LucideProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" style={style} aria-hidden>
      <Path d="M13 17v-7c0-2-2-2-2 0V7c0-2-2-2-2 0V5c0-2-2-2-2 0v7-5c0-2-2-2-2 0v8-2c0-2-2-2-2 0v5c0 5 3 8 6 8 2 0 4-2 5-5m1-4v-7c0-2 2-2 2 0V7c0-2 2-2 2 0V5c0-2 2-2 2 0v7-5c0-2 2-2 2 0v8-2c0-2 2-2 2 0v5c0 5-3 8-6 8-2 0-4-2-5-5"
        fill="none" stroke={color} strokeWidth={1.55} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
