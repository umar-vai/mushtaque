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
  let next = list.find(p => p.time.getTime() > now) ?? null;
  if (!next) {
    const tomorrow = new PrayerTimes(new Coordinates(loc.lat, loc.lng), new Date(date.getTime() + 86400000), params);
    next = { key: 'fajr', name: PRAYER_NAMES.fajr, time: tomorrow.fajr };
  }
  return { list, next, minutesLeft: Math.max(0, Math.round((next.time.getTime() - now) / 60000)) };
}
