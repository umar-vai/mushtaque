import * as Haptics from 'expo-haptics';

/** Small physical feedback on phones (zikr count, goal reached). Silently ignored where unsupported. */
export const tick = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); };
export const success = () => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); };
