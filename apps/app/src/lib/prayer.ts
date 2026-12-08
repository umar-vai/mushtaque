import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan';

/** Default: Dhaka. Hanafi Asr, University of Islamic Sciences Karachi (standard in Bangladesh). */
export const DHAKA = { lat: 23.8103, lng: 90.4125, name: 'ঢাকা' };

export const PRAYER_NAMES = { fajr: 'ফজর', dhuhr: 'যোহর', asr: 'আসর', maghrib: 'মাগরিব', isha: 'ইশা' } as const;
export type PrayerKey = keyof typeof PRAYER_NAMES;
const ORDER: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export function prayerDay(date = new Date(), loc = DHAKA) {
  const params = CalculationMethod.Karachi();
  params.madhab = Madhab.Hanafi;
  const t = new PrayerTimes(new Coordinates(loc.lat, loc.lng), date, params);
  const list = ORDER.map(k => ({ key: k, name: PRAYER_NAMES[k], time: t[k] as Date }));
  const now = date.getTime();
  const at = (offsetDays: number) => new PrayerTimes(new Coordinates(loc.lat, loc.lng), new Date(date.getTime() + offsetDays * 86400000), params);
  const i = list.findIndex(p => p.time.getTime() > now);
  const next = i >= 0 ? list[i] : { key: 'fajr' as PrayerKey, name: PRAYER_NAMES.fajr, time: at(1).fajr };
  // Previous prayer start: before today's Fajr it is yesterday's Isha.
  const prevTime = i > 0 ? list[i - 1].time : i === 0 ? at(-1).isha : list[list.length - 1].time;
  const span = next.time.getTime() - prevTime.getTime();
  /** 0…1: how far we are from the previous prayer to the next one. */
  const progress = span > 0 ? Math.min(1, Math.max(0, (now - prevTime.getTime()) / span)) : 0;
  return { list, next, progress, minutesLeft: Math.max(0, Math.round((next.time.getTime() - now) / 60000)) };
}

export type ReminderMode = 'off' | 'atTime' | 'before10';

/** Reminder times for the next `days` days (only future ones). Pure, so it is easy to reason about. */
export function planPrayerReminders(now: Date, mode: ReminderMode, days = 3, loc = DHAKA) {
  if (mode === 'off') return [];
  const lead = mode === 'before10' ? 10 * 60_000 : 0;
  const out: { key: PrayerKey; name: string; prayerAt: Date; at: Date }[] = [];
  for (let d = 0; d < days; d++) {
    const day = new Date(now.getTime() + d * 86400000);
    for (const p of prayerDay(day, loc).list) {
      const at = new Date(p.time.getTime() - lead);
      if (at.getTime() > now.getTime() + 30_000) out.push({ key: p.key, name: p.name, prayerAt: p.time, at });
    }
  }
  return out;
}
