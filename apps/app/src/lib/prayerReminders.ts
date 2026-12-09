import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { load, save } from './storage';
import { planPrayerReminders, type ReminderMode } from './prayer';
import { getPlace } from './places';
import { bnTime } from './bn';

/**
 * Local prayer reminders (no server, no push token; works in Expo Go). We keep 3 days scheduled and
 * roll the window forward every time the app opens. Delivery is "best effort" (no exact-alarm
 * permission, which Play restricts to alarm apps): Android may deliver a minute or two late.
 */
const KEY = 'prayer.reminders';
const CHANNEL = 'prayer';
export const remindersSupported = true;
/** ফজর → ফজরের, ইশা → ইশার */
const possessive = (n: string) => (n.endsWith('া') ? `${n}র` : `${n}ের`);

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
});

export const getReminderMode = () => load<ReminderMode>(KEY, 'off');

async function ensurePermission() {
  if (Platform.OS === 'android') {
    // The channel must exist before Android 13+ shows the permission prompt.
    await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'নামাজের সময়', importance: Notifications.AndroidImportance.HIGH, sound: 'default' });
  }
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  if (!cur.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

async function clearPrayer() {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(all.filter(n => n.content.data?.kind === 'prayer').map(n => Notifications.cancelScheduledNotificationAsync(n.identifier)));
}

/** Saves the choice and (re)schedules. Returns false when the phone refused notification permission. */
export async function setReminderMode(mode: ReminderMode): Promise<boolean> {
  if (mode !== 'off' && !(await ensurePermission())) return false;
  await save(KEY, mode);
  await syncPrayerReminders(mode);
  return true;
}

export async function syncPrayerReminders(mode?: ReminderMode) {
  try {
    const m = mode ?? (await getReminderMode());
    await clearPrayer();
    if (m === 'off') return;
    if (!(await Notifications.getPermissionsAsync()).granted) return;
    const place = await getPlace();
    for (const r of planPrayerReminders(new Date(), m, 3, place)) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: m === 'before10' ? `১০ মিনিট পর ${r.name}` : `${possessive(r.name)} সময় হয়েছে`,
          body: `${r.name} ${bnTime(r.prayerAt)} · ${place.name}`,
          data: { kind: 'prayer', url: '/' },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.at, channelId: CHANNEL },
      });
    }
  } catch {
    /* never block the app on scheduling */
  }
}
