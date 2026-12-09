import { textScale } from '@drmushtaque/ui';
import { useTheme } from '@/theme/ThemeProvider';

/** Web: the browser's range input (keyboard, mouse and touch already work). */
export function SizeSlider() {
  const { c, scale, setScale } = useTheme();
  return (
    <input
      type="range"
      aria-label="ফন্ট সাইজ"
      min={textScale.min}
      max={textScale.max}
      step={textScale.step}
      value={scale}
      onChange={e => setScale(Number(e.currentTarget.value))}
      style={{ width: '100%', height: 48, margin: 0, accentColor: c.primary, cursor: 'pointer' }}
    />
  );
}
