import { Pressable, Platform, type PressableProps } from 'react-native';
import { router, type Href } from 'expo-router';

/**
 * Pressable that navigates. Used instead of `<Link asChild><Pressable style={fn}>`, which on web drops
 * function styles (rows lost flexDirection and wrapped). Web keeps link semantics for screen readers.
 */
export function PressLink({ href, ...rest }: PressableProps & { href: Href }) {
  return (
    <Pressable
      accessibilityRole="link"
      {...(Platform.OS === 'web' ? ({ href: typeof href === 'string' ? href : undefined } as object) : null)}
      {...rest}
      onPress={e => { rest.onPress?.(e); router.push(href); }}
    />
  );
}
