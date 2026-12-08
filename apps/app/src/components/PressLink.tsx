import { Platform, type PressableProps } from 'react-native';
import { router, type Href } from 'expo-router';
import { Tap } from './Motion';

/**
 * Pressable that navigates (with gentle press feedback, see Motion.Tap). Used instead of `<Link asChild><Pressable style={fn}>`, which on web drops
 * function styles (rows lost flexDirection and wrapped). Web keeps link semantics for screen readers.
 */
export function PressLink({ href, ...rest }: PressableProps & { href: Href; scaleTo?: number }) {
  return (
    <Tap
      accessibilityRole="link"
      {...(Platform.OS === 'web' ? ({ href: typeof href === 'string' ? href : undefined } as object) : null)}
      {...rest}
      onPress={e => { rest.onPress?.(e); router.push(href); }}
    />
  );
}
