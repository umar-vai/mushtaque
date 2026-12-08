import type { ReminderMode } from './prayer';

/** Web: browsers cannot fire reminders while the site is closed; offered in the phone app only. */
export const remindersSupported = false;
export const getReminderMode = async (): Promise<ReminderMode> => 'off';
export const setReminderMode = async (_m: ReminderMode) => false;
export const syncPrayerReminders = async (_m?: ReminderMode) => {};
