import { View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { Atmosphere, Domes } from './Bento';
import { useTheme } from '@/theme/ThemeProvider';

/** Drawn mihrab placeholder used when a bayan has no thumbnail (audio) or before the image loads. */
export function Poster({ children }: { children?: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={{ aspectRatio: 16 / 9, backgroundColor: c.posterBg, overflow: 'hidden' }}>
      <Atmosphere variant="hero" />
      <Domes color={c.onHero} height={38} />
      <Svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', width: '100%', height: '100%' }}>
        <G fill="none" stroke={c.posterFg} strokeWidth={1.2}>
          <Path d="M110 180V86q0-30 50-52 50 22 50 52v94" opacity={0.9} />
          <Path d="M124 180V90q0-22 36-40 36 18 36 40v90" opacity={0.45} />
          <Path d="M160 50v22" opacity={0.8} />
          <Path d="M152 72h16l-3 14h-10z" opacity={0.9} />
        </G>
        <Circle cx={160} cy={80} r={3} fill={c.posterFg} opacity={0.8} />
      </Svg>
      {children}
    </View>
  );
}
