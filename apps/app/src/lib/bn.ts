/** Bangla numerals, dates and calendars. Pure functions, no Intl dependency (Hermes-safe). */
const DIGITS = '০১২৩৪৫৬৭৮৯';
export const bn = (v: number | string) => String(v).replace(/\d/g, d => DIGITS[+d]);

export const BN_WEEKDAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
export const BN_MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const BANGLA_MONTHS = ['বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র'];
const HIJRI_MONTHS = ['মুহাররম', 'সফর', 'রবিউল আউয়াল', 'রবিউস সানি', 'জুমাদাল উলা', 'জুমাদাল উখরা', 'রজব', 'শাবান', 'রমজান', 'শাওয়াল', 'জিলকদ', 'জিলহজ'];

/** "বুধবার, ৯ ডিসেম্বর" */
export function bnDate(d: Date, opts: { weekday?: boolean; year?: boolean } = {}) {
  const s = `${bn(d.getDate())} ${BN_MONTHS[d.getMonth()]}${opts.year ? ' ' + bn(d.getFullYear()) : ''}`;
  return opts.weekday === false ? s : `${BN_WEEKDAYS[d.getDay()]}, ${s}`;
}

/** "৪:০৫" in 12-hour form (Bangladesh convention, no AM/PM — context gives it). */
export function bnTime(d: Date) {
  const h = d.getHours() % 12 || 12;
  return `${bn(h)}:${bn(String(d.getMinutes()).padStart(2, '0'))}`;
}

/** Revised Bangla calendar (Bangladesh, 2019 revision): Boishakh 1 = 14 April. */
export function banglaDate(d: Date) {
  const lengths = (gYear: number) => {
    const leap = (gYear % 4 === 0 && gYear % 100 !== 0) || gYear % 400 === 0;
    return [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, leap ? 30 : 29, 30];
  };
  const y = d.getFullYear();
  const start = new Date(y, 3, 14);
  const baseYear = d >= start ? y : y - 1;
  const from = new Date(baseYear, 3, 14);
  let days = Math.floor((Date.UTC(y, d.getMonth(), d.getDate()) - Date.UTC(from.getFullYear(), 3, 14)) / 86400000);
  const ml = lengths(baseYear + 1); // Falgun of the following Gregorian year carries the leap day
  let m = 0;
  while (days >= ml[m]) { days -= ml[m]; m++; }
  return `${bn(days + 1)} ${BANGLA_MONTHS[m]} ${bn(baseYear - 593)}`;
}

/** Tabular (Kuwaiti) Hijri approximation; may differ ±1 day from local moon sighting. */
export function hijriDate(d: Date, offsetDays = 0) {
  const jd = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) + 2440587.5 + 0.5) + offsetDays;
  const l0 = jd - 1948440 + 10632;
  const n = Math.floor((l0 - 1) / 10631);
  const l1 = l0 - 10631 * n + 354;
  const j = Math.floor((10985 - l1) / 5316) * Math.floor((50 * l1) / 17719) + Math.floor(l1 / 5670) * Math.floor((43 * l1) / 15238);
  const l2 = l1 - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const month = Math.floor((24 * l2) / 709);
  const day = l2 - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return `${bn(day)} ${HIJRI_MONTHS[month - 1]} ${bn(year)}`;
}

export function durationBn(sec: number | null | undefined) {
  if (!sec) return '';
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  const mm = String(m).padStart(h ? 2 : 1, '0'), ss = String(s).padStart(2, '0');
  return bn(h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`);
}
